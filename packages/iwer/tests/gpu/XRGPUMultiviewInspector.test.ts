/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mat4 } from 'gl-matrix';
import {
  STEREO_ARRAY_BLIT_WGSL,
  XRDevice,
  XRGPUBinding,
  XRGPUFrameInspector,
  alignBytesPerRow,
  appleVisionPro,
  computeAsymmetricProjectionMatrix,
  metaVRGlasses,
  pico4Ultra,
  snapSpectacles,
  xrealAura,
  type XRGPUDeviceLike,
  type XRGPUTextureDescriptorLike,
  type XRGPUTextureLike,
} from '../../src/index.js';
import { XRReferenceSpaceType } from '../../src/spaces/XRReferenceSpace.js';

interface BackingTexture extends XRGPUTextureLike {
  readonly layers: Uint8Array[];
}

function createPixelBackedMockGPUDevice(features: string[] = []): {
  device: XRGPUDeviceLike;
  createdTextures: BackingTexture[];
  draws: number[];
} {
  const featureSet = new Set(features);
  const createdTextures: BackingTexture[] = [];
  const draws: number[] = [];

  const device: XRGPUDeviceLike = {
    features: {
      has: (name: string) => featureSet.has(name),
    },
    createTexture(desc: XRGPUTextureDescriptorLike): BackingTexture {
      const layerCount = desc.size.depthOrArrayLayers ?? 1;
      const layers = Array.from(
        { length: layerCount },
        () => new Uint8Array(desc.size.width * desc.size.height * 4),
      );
      const tex: BackingTexture = {
        width: desc.size.width,
        height: desc.size.height,
        depthOrArrayLayers: layerCount,
        format: desc.format,
        sampleCount: desc.sampleCount ?? 1,
        usage: desc.usage,
        layers,
        createView: (viewDesc) => ({ tex, viewDesc }),
        destroy: () => {},
      };
      createdTextures.push(tex);
      return tex;
    },
    createBuffer({ size }) {
      const backing = new ArrayBuffer(size);
      return {
        backing,
        mapAsync: async () => {},
        getMappedRange: (offset = 0, len = size) =>
          backing.slice(offset, offset + len),
        unmap: () => {},
        destroy: () => {},
      };
    },
    createShaderModule: ({ code }) => ({ code }),
    createRenderPipeline: (desc) => ({
      desc,
      getBindGroupLayout: () => ({ layoutIndex: 0 }),
    }),
    createSampler: (desc) => ({ desc }),
    createBindGroup: (desc) => ({ desc }),
    createCommandEncoder() {
      const ops: Array<() => void> = [];
      return {
        copyTextureToBuffer(
          source: {
            texture: BackingTexture;
            origin?: { x?: number; y?: number; z?: number };
          },
          destination: {
            buffer: { backing: ArrayBuffer };
            bytesPerRow: number;
          },
          copySize: { width: number; height: number },
        ) {
          ops.push(() => {
            const z = source.origin?.z ?? 0;
            const ox = source.origin?.x ?? 0;
            const oy = source.origin?.y ?? 0;
            const srcLayer = source.texture.layers[z];
            const dst = new Uint8Array(destination.buffer.backing);
            for (let row = 0; row < copySize.height; row++) {
              const srcRowStart = ((oy + row) * source.texture.width + ox) * 4;
              const dstRowStart = row * destination.bytesPerRow;
              dst.set(
                srcLayer.subarray(
                  srcRowStart,
                  srcRowStart + copySize.width * 4,
                ),
                dstRowStart,
              );
            }
          });
        },
        beginRenderPass() {
          return {
            setPipeline() {},
            setBindGroup() {},
            draw(vertexCount: number) {
              ops.push(() => draws.push(vertexCount));
            },
            end() {},
          };
        },
        finish: () => ({ ops }),
      };
    },
    queue: {
      submit(commandBuffers: Array<{ ops?: Array<() => void> }>) {
        for (const cmd of commandBuffers) {
          for (const op of cmd.ops ?? []) {
            op();
          }
        }
      },
    },
  };

  return { device, createdTextures, draws };
}

function fillLayerRGBA(
  tex: BackingTexture,
  layerIndex: number,
  r: number,
  g: number,
  b: number,
  a: number,
): void {
  const buf = tex.layers[layerIndex];
  for (let i = 0; i < buf.length; i += 4) {
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = a;
  }
}

async function flushAnimationFrame(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 25));
}

describe('WebGPU multiview emulation, asymmetric frustums, and stereo eye readback', () => {
  test('computeAsymmetricProjectionMatrix encodes off-axis vertical shift for asymmetric optics', () => {
    const out = mat4.create();
    const mask = metaVRGlasses.visibilityMask!;
    computeAsymmetricProjectionMatrix(out, mask.left, 0.1, 100);

    // 25° up vs 43° down produces a non-zero vertical frustum asymmetry in m[9]
    expect(out[9]).not.toBeCloseTo(0, 2);
    expect(out[8]).toBeCloseTo(0, 5); // 37° left == 37° right
    expect(out[0]).toBeGreaterThan(0);
    expect(out[5]).toBeGreaterThan(0);
  });

  test.each([appleVisionPro, xrealAura, snapSpectacles, metaVRGlasses])(
    '$name uses per-eye visibilityMask frustum matrices during WebGPU XR frames',
    async (config) => {
      const device = new XRDevice(config, { stereoEnabled: true });
      device.installRuntime({ polyfillLayers: false });
      const { device: gpuDevice } = createPixelBackedMockGPUDevice();
      const mode = config.supportedSessionModes.includes('immersive-ar')
        ? 'immersive-ar'
        : 'immersive-vr';
      const session = await navigator.xr!.requestSession(mode);
      const refSpace = await session.requestReferenceSpace(
        XRReferenceSpaceType.Local,
      );
      const binding = new XRGPUBinding(session as any, gpuDevice);
      const layer = binding.createProjectionLayer({ scaleFactor: 0.25 });
      session.updateRenderState({ layers: [layer] } as any);

      const expectedLeft = mat4.create();
      computeAsymmetricProjectionMatrix(
        expectedLeft,
        config.visibilityMask!.left,
        0.1,
        1000,
      );

      let capturedLeft: Float32Array | null = null;
      session.requestAnimationFrame((_t, frame) => {
        const pose = frame.getViewerPose(refSpace);
        capturedLeft = new Float32Array(pose!.views[0].projectionMatrix);
      });
      await flushAnimationFrame();

      expect(capturedLeft).not.toBeNull();
      for (let i = 0; i < 16; i++) {
        expect(capturedLeft![i]).toBeCloseTo(expectedLeft[i], 4);
      }

      await session.end();
      device.uninstallRuntime();
    },
  );

  test('multiview and multiviewMSAA capability matrix clamps layer sampleCount and gates getMultiviewSubImage', async () => {
    const device = new XRDevice(pico4Ultra, {
      stereoEnabled: true,
      emulateMultiview: false,
      emulateMultiviewMSAA: false,
    });
    device.installRuntime({ polyfillLayers: false });
    const { device: plainGpu } = createPixelBackedMockGPUDevice();
    const session = await navigator.xr!.requestSession('immersive-vr');
    const binding = new XRGPUBinding(session as any, plainGpu);

    // Without multiview capability: falls back to single-view, 4x MSAA allowed for 2-pass
    expect(binding.supportsMultiview).toBe(false);
    expect(binding.supportsMultiviewMSAA).toBe(false);
    const nonMvLayer = binding.createProjectionLayer({
      multiview: true,
      sampleCount: 4,
      scaleFactor: 0.25,
    });
    expect(nonMvLayer.multiview).toBe(false);
    expect(nonMvLayer.sampleCount).toBe(4);
    expect(() => binding.getMultiviewSubImage(nonMvLayer)).toThrow(
      'Multiview is not supported',
    );

    // With emulateMultiview only (no multisample-array): multiview enabled, MSAA clamped to 1
    device.emulateMultiview = true;
    expect(binding.supportsMultiview).toBe(true);
    expect(binding.supportsMultiviewMSAA).toBe(false);
    const mvNoMsaa = binding.createProjectionLayer({
      multiview: true,
      sampleCount: 4,
      scaleFactor: 0.25,
    });
    expect(mvNoMsaa.multiview).toBe(true);
    expect(mvNoMsaa.sampleCount).toBe(1);

    // With both emulateMultiview and emulateMultiviewMSAA: 4x multiview MSAA active
    device.emulateMultiviewMSAA = true;
    const mvWithMsaa = binding.createProjectionLayer({
      multiview: true,
      sampleCount: 4,
      scaleFactor: 0.25,
    });
    expect(mvWithMsaa.multiview).toBe(true);
    expect(mvWithMsaa.sampleCount).toBe(4);

    // Verify getMultiviewSubImage returns 2-layer 2d-array descriptor inside active frame
    session.updateRenderState({ layers: [mvWithMsaa] } as any);
    let mvDesc: ReturnType<
      ReturnType<XRGPUBinding['getMultiviewSubImage']>['getViewDescriptor']
    > | null = null;
    session.requestAnimationFrame(() => {
      mvDesc = binding.getMultiviewSubImage(mvWithMsaa).getViewDescriptor();
    });
    await flushAnimationFrame();
    expect(mvDesc).toEqual({
      dimension: '2d-array',
      baseMipLevel: 0,
      mipLevelCount: 1,
      baseArrayLayer: 0,
      arrayLayerCount: 2,
    });

    await session.end();
    device.uninstallRuntime();
  });

  test('XRGPUFrameInspector reads both eyes independently and detects distinct stereo, single-eye blackout, and mono duplication', async () => {
    expect(alignBytesPerRow(10, 4)).toBe(256);
    expect(alignBytesPerRow(64, 4)).toBe(256);
    expect(alignBytesPerRow(65, 4)).toBe(512);

    const device = new XRDevice(
      {
        ...pico4Ultra,
        recommendedEyeWidth: 16,
        recommendedEyeHeight: 16,
      },
      {
        stereoEnabled: true,
        emulateMultiview: true,
        emulateMultiviewMSAA: true,
      },
    );
    device.installRuntime({ polyfillLayers: false });
    const {
      device: gpuDevice,
      createdTextures,
      draws,
    } = createPixelBackedMockGPUDevice();
    const session = await navigator.xr!.requestSession('immersive-vr');
    const binding = new XRGPUBinding(session as any, gpuDevice);
    const layer = binding.createProjectionLayer({
      colorFormat: 'bgra8unorm',
      textureType: 'texture-array',
      multiview: true,
      sampleCount: 4,
    });
    const colorTex = createdTextures[0];
    const inspector = device.createGPUInspector(gpuDevice);
    expect(inspector).toBeInstanceOf(XRGPUFrameInspector);

    // Case 1: Distinct stereo (left = red in BGRA [0,0,255,255], right = blue in BGRA [255,0,0,255])
    fillLayerRGBA(colorTex, 0, 0, 0, 255, 255);
    fillLayerRGBA(colorTex, 1, 255, 0, 0, 255);
    const stereo = await inspector.compareStereoEyes(layer);
    expect(stereo.leftNonEmpty).toBe(true);
    expect(stereo.rightNonEmpty).toBe(true);
    expect(stereo.identicalEyes).toBe(false);
    expect(stereo.maxAbsDiff).toBe(255);
    expect(stereo.multiview).toBe(true);
    expect(stereo.sampleCount).toBe(4);
    // BGRA -> RGBA swizzle verified
    expect(Array.from(stereo.left.pixels.slice(0, 4))).toEqual([
      255, 0, 0, 255,
    ]);
    expect(Array.from(stereo.right.pixels.slice(0, 4))).toEqual([
      0, 0, 255, 255,
    ]);

    // Case 2: Single-eye blackout (right eye cleared/empty)
    fillLayerRGBA(colorTex, 1, 0, 0, 0, 0);
    const blackout = await inspector.compareStereoEyes(layer);
    expect(blackout.leftNonEmpty).toBe(true);
    expect(blackout.rightNonEmpty).toBe(false);
    expect(blackout.identicalEyes).toBe(false);

    // Case 3: Mono duplicated into both eyes (broken view_index)
    fillLayerRGBA(colorTex, 1, 0, 0, 255, 255);
    const monoDup = await inspector.compareStereoEyes(layer);
    expect(monoDup.leftNonEmpty).toBe(true);
    expect(monoDup.rightNonEmpty).toBe(true);
    expect(monoDup.identicalEyes).toBe(true);
    expect(monoDup.meanAbsDiff).toBe(0);

    // Side-by-side WGSL preview blit submits full-screen triangle cleanly
    expect(STEREO_ARRAY_BLIT_WGSL).toContain('texture_2d_array<f32>');
    const previewTex = gpuDevice.createTexture({
      size: { width: 32, height: 16, depthOrArrayLayers: 1 },
      format: 'bgra8unorm',
      usage: 0x10,
    });
    inspector.presentStereoPreview(layer, {
      getCurrentTexture: () => previewTex,
    });
    expect(draws).toEqual([3]);

    await session.end();
    device.uninstallRuntime();
  });
});
