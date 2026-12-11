/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  XRCompositionLayer,
  XRDevice,
  XRGPUBinding,
  XRGPUProjectionLayer,
  XRGPUSubImage,
  XRGPU_TEXTURE_USAGE,
  oculusQuest1,
  pico4Ultra,
  samsungGalaxyXR,
  snapSpectacles,
  type XRGPUDeviceLike,
  type XRGPUTextureDescriptorLike,
  type XRGPUTextureLike,
} from '../../src/index.js';
import { XRReferenceSpaceType } from '../../src/spaces/XRReferenceSpace.js';
import { XREye } from '../../src/views/XRView.js';

interface MockTexture extends XRGPUTextureLike {
  readonly descriptor: XRGPUTextureDescriptorLike;
  destroyed: boolean;
}

function createMockGPUDevice(): {
  device: XRGPUDeviceLike;
  textures: MockTexture[];
} {
  const textures: MockTexture[] = [];
  const device: XRGPUDeviceLike = {
    createTexture(descriptor: XRGPUTextureDescriptorLike): XRGPUTextureLike {
      const tex: MockTexture = {
        descriptor,
        width: descriptor.size.width,
        height: descriptor.size.height,
        depthOrArrayLayers: descriptor.size.depthOrArrayLayers ?? 1,
        format: descriptor.format,
        sampleCount: descriptor.sampleCount ?? 1,
        usage: descriptor.usage,
        destroyed: false,
        createView(viewDesc) {
          return { texture: tex, viewDesc };
        },
        destroy() {
          tex.destroyed = true;
        },
      };
      textures.push(tex);
      return tex;
    },
  };
  return { device, textures };
}

async function flushAnimationFrame(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 25));
}

describe('XRGPUBinding and XRGPUProjectionLayer', () => {
  test('installRuntime exposes XRGPUBinding and XRGPUSubImage and uninstallRuntime restores them', () => {
    const globalObj: Record<string, unknown> = {};
    const device = new XRDevice(pico4Ultra);
    device.installRuntime({ globalObject: globalObj, polyfillLayers: false });

    expect(globalObj.XRGPUBinding).toBe(XRGPUBinding);
    expect(globalObj.XRGPUSubImage).toBe(XRGPUSubImage);
    expect(globalObj.XRGPUProjectionLayer).toBe(XRGPUProjectionLayer);
    expect(globalObj.XRCompositionLayer).toBe(XRCompositionLayer);

    device.uninstallRuntime();
    expect('XRGPUBinding' in globalObj).toBe(false);
    expect('XRGPUSubImage' in globalObj).toBe(false);
    expect('XRGPUProjectionLayer' in globalObj).toBe(false);
  });

  test('rejects inline sessions, ended sessions, and invalid GPUDevice', async () => {
    const device = new XRDevice(pico4Ultra);
    device.installRuntime({ polyfillLayers: false });
    const { device: gpuDevice } = createMockGPUDevice();

    const inlineSession = await navigator.xr!.requestSession('inline');
    expect(() => new XRGPUBinding(inlineSession as any, gpuDevice)).toThrow(
      'immersive',
    );
    await inlineSession.end();

    const vrSession = await navigator.xr!.requestSession('immersive-vr');
    expect(() => new XRGPUBinding(vrSession as any, {} as any)).toThrow(
      TypeError,
    );
    await vrSession.end();
    expect(() => new XRGPUBinding(vrSession as any, gpuDevice)).toThrow(
      'ended',
    );

    device.uninstallRuntime();
  });

  test.each([
    { config: oculusQuest1, width: 1216, height: 1344 },
    { config: pico4Ultra, width: 2032, height: 2245 },
    { config: samsungGalaxyXR, width: 3552, height: 3840 },
    { config: snapSpectacles, width: 1200, height: 1200 },
  ])(
    'creates 2-layer texture-array projection layer sized from $config.name recommended eye resolution',
    async ({ config, width, height }) => {
      const device = new XRDevice(config);
      device.installRuntime({ polyfillLayers: false });
      const { device: gpuDevice, textures } = createMockGPUDevice();
      const mode = config.supportedSessionModes.includes('immersive-ar')
        ? 'immersive-ar'
        : 'immersive-vr';
      const session = await navigator.xr!.requestSession(mode);

      const binding = new XRGPUBinding(session as any, gpuDevice);
      expect(binding.nativeProjectionScaleFactor).toBe(1.0);
      expect(typeof binding.getPreferredColorFormat()).toBe('string');

      const layer = binding.createProjectionLayer({
        textureType: 'texture-array',
        colorFormat: 'bgra8unorm',
        depthStencilFormat: 'depth24plus-stencil8',
        scaleFactor: 0.5,
      });

      expect(layer).toBeInstanceOf(XRCompositionLayer);
      expect(layer.textureType).toBe('texture-array');
      expect(layer.textureWidth).toBe(Math.round(width * 0.5));
      expect(layer.textureHeight).toBe(Math.round(height * 0.5));
      expect(layer.textureArrayLength).toBe(2);
      expect(layer.colorFormat).toBe('bgra8unorm');
      expect(layer.depthStencilFormat).toBe('depth24plus-stencil8');
      expect(layer.ignoreDepthValues).toBe(false);
      expect(textures).toHaveLength(2);
      expect(
        textures[0].usage! & XRGPU_TEXTURE_USAGE.RENDER_ATTACHMENT,
      ).toBeTruthy();
      expect(textures[0].usage! & XRGPU_TEXTURE_USAGE.COPY_SRC).toBeTruthy();

      layer.destroy();
      expect(textures[0].destroyed).toBe(true);
      expect(textures[1].destroyed).toBe(true);

      await session.end();
      device.uninstallRuntime();
    },
  );

  test('supports side-by-side texture layout and depthStencilFormat: null', async () => {
    const device = new XRDevice(pico4Ultra);
    device.installRuntime({ polyfillLayers: false });
    const { device: gpuDevice, textures } = createMockGPUDevice();
    const session = await navigator.xr!.requestSession('immersive-vr');
    const binding = new XRGPUBinding(session as any, gpuDevice);

    const layer = binding.createProjectionLayer({
      textureType: 'texture',
      depthStencilFormat: null,
      scaleFactor: 0.5,
    });

    expect(layer.textureType).toBe('texture');
    expect(layer.textureWidth).toBe(Math.round(2032 * 0.5) * 2);
    expect(layer.textureHeight).toBe(Math.round(2245 * 0.5));
    expect(layer.textureArrayLength).toBe(1);
    expect(layer.ignoreDepthValues).toBe(true);
    expect(textures).toHaveLength(1);

    await session.end();
    device.uninstallRuntime();
  });

  test('runs XRSession frames with layers:[gpuLayer] and baseLayer:null and returns per-eye XRGPUSubImage', async () => {
    const device = new XRDevice(pico4Ultra, { stereoEnabled: true });
    device.installRuntime({ polyfillLayers: false });
    const { device: gpuDevice } = createMockGPUDevice();
    const session = await navigator.xr!.requestSession('immersive-vr');
    const refSpace = await session.requestReferenceSpace(
      XRReferenceSpaceType.Local,
    );

    const binding = new XRGPUBinding(session as any, gpuDevice);
    const layer = binding.createProjectionLayer({
      textureType: 'texture-array',
      colorFormat: 'rgba8unorm',
    });

    // Rejects getViewSubImage outside active frame
    expect(() =>
      binding.getViewSubImage(layer, { eye: XREye.Left } as any),
    ).toThrow('XRFrame');

    session.updateRenderState({ layers: [layer] } as any);

    const observed: Array<{
      eye: string;
      baseArrayLayer: number | undefined;
      width: number;
      height: number;
      hasDepth: boolean;
    }> = [];

    session.requestAnimationFrame((_time, frame) => {
      const pose = frame.getViewerPose(refSpace);
      expect(pose).not.toBeNull();
      expect(pose!.views).toHaveLength(2);
      for (const view of pose!.views) {
        const sub = binding.getViewSubImage(layer, view as any);
        const desc = sub.getViewDescriptor();
        observed.push({
          eye: view.eye,
          baseArrayLayer: desc.baseArrayLayer,
          width: sub.viewport.width,
          height: sub.viewport.height,
          hasDepth: sub.depthStencilTexture !== null,
        });
      }
    });

    await flushAnimationFrame();

    expect(observed).toEqual([
      {
        eye: 'left',
        baseArrayLayer: 0,
        width: 2032,
        height: 2245,
        hasDepth: true,
      },
      {
        eye: 'right',
        baseArrayLayer: 1,
        width: 2032,
        height: 2245,
        hasDepth: true,
      },
    ]);

    await session.end();
    device.uninstallRuntime();
  });
});
