/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  XRDevice,
  appleVisionPro,
  appleVisionProVisibilityMask,
  htcViveXrElite,
  metaQuest2,
  metaQuest3,
  metaQuestPro,
  oculusGo,
  oculusQuest1,
  pico4,
  pico4Ultra,
  samsungGalaxyXR,
  snapSpectacles,
  snapSpectaclesVisibilityMask,
  xrealAura,
  xrealAuraVisibilityMask,
} from '../../src/index.js';
import { XREnvironmentBlendMode } from '../../src/session/XRSession.js';

const degrees = (value: number): number => (value * Math.PI) / 180;

describe('Multi-device headset profiles', () => {
  test.each([
    {
      config: oculusGo,
      width: 1280,
      height: 1440,
      rates: [60, 72],
      nominal: 60,
      primaryInput: 'controller',
      profileId: 'oculus-go',
    },
    {
      config: oculusQuest1,
      width: 1216,
      height: 1344,
      rates: [72, 80, 90],
      nominal: 72,
      primaryInput: 'controller',
      profileId: 'oculus-touch-v2',
    },
    {
      config: metaQuest2,
      width: 1440,
      height: 1584,
      rates: [72, 80, 90, 120],
      nominal: 72,
      primaryInput: 'controller',
      profileId: 'oculus-touch-v3',
    },
    {
      config: metaQuestPro,
      width: 1536,
      height: 1600,
      rates: [72, 80, 90, 120],
      nominal: 90,
      primaryInput: 'controller',
      profileId: 'meta-quest-touch-pro',
    },
    {
      config: metaQuest3,
      width: 2064,
      height: 2208,
      rates: [72, 80, 90, 120],
      nominal: 90,
      primaryInput: 'controller',
      profileId: 'meta-quest-touch-plus',
    },
    {
      config: pico4,
      width: 2160,
      height: 2160,
      rates: [72, 90],
      nominal: 72,
      primaryInput: 'controller',
      profileId: 'pico-4',
    },
    {
      config: pico4Ultra,
      width: 2032,
      height: 2245,
      rates: [72, 90],
      nominal: 90,
      primaryInput: 'controller',
      profileId: 'pico-4u',
    },
    {
      config: htcViveXrElite,
      width: 1920,
      height: 1920,
      rates: [90],
      nominal: 90,
      primaryInput: 'controller',
      profileId: 'htc-vive-focus-3',
    },
    {
      config: samsungGalaxyXR,
      width: 3552,
      height: 3840,
      rates: [60, 72, 90],
      nominal: 72,
      primaryInput: 'controller',
      profileId: 'samsung-galaxyxr',
    },
    {
      config: appleVisionPro,
      width: 3660,
      height: 3200,
      rates: [90, 96, 100],
      nominal: 90,
      primaryInput: 'hand',
      profileId: undefined,
    },
    {
      config: xrealAura,
      width: 1920,
      height: 1200,
      rates: [60, 72, 90, 120],
      nominal: 90,
      primaryInput: 'hand',
      profileId: undefined,
    },
    {
      config: snapSpectacles,
      width: 1200,
      height: 1200,
      rates: [60, 120],
      nominal: 60,
      primaryInput: 'hand',
      profileId: undefined,
    },
  ])(
    '$config.name exposes accurate eye resolution, frame rates, and input defaults',
    ({ config, width, height, rates, nominal, primaryInput, profileId }) => {
      const device = new XRDevice(config);
      expect(device.name).toBe(config.name);
      expect(device.recommendedEyeResolution).toEqual({ width, height });
      expect(device.supportedFrameRates).toEqual(rates);
      expect(device.internalNominalFrameRate).toBe(nominal);
      expect(device.primaryInputMode).toBe(primaryInput);

      if (profileId) {
        const controller = device.controllers.right ?? device.controllers.left;
        expect(controller).toBeDefined();
        expect(controller!.inputSource.profiles[0]).toBe(profileId);
      } else {
        expect(Object.keys(device.controllers)).toHaveLength(0);
        expect(device.hands.left).toBeDefined();
        expect(device.hands.right).toBeDefined();
      }
    },
  );

  test('Oculus Go exposes a single right-hand 3DOF controller and VR-only opaque session mode', () => {
    const go = new XRDevice(oculusGo);
    expect(go.controllers.right).toBeDefined();
    expect(go.controllers.left).toBeUndefined();
    expect(go.supportedSessionModes).toEqual(['inline', 'immersive-vr']);
    expect(go.ipd).toBeCloseTo(0.064);
    expect(go.fovy).toBeCloseTo(degrees(90));
  });

  test('Optical see-through glasses (XREAL Aura, Snap Spectacles) use Additive AR blend and visibility masks', () => {
    const aura = new XRDevice(xrealAura);
    expect(xrealAura.environmentBlendModes['immersive-ar']).toBe(
      XREnvironmentBlendMode.Additive,
    );
    expect(aura.visibilityMask).toBe(xrealAuraVisibilityMask);
    expect(aura.fovy).toBeCloseTo(degrees(37.5));

    const specs = new XRDevice(snapSpectacles);
    expect(snapSpectacles.environmentBlendModes['immersive-ar']).toBe(
      XREnvironmentBlendMode.Additive,
    );
    expect(snapSpectacles.supportedSessionModes).toEqual([
      'inline',
      'immersive-ar',
    ]);
    expect(specs.visibilityMask).toBe(snapSpectaclesVisibilityMask);
    expect(specs.fovy).toBeCloseTo(degrees(32.5));
  });

  test('Apple Vision Pro and Samsung Galaxy XR expose gaze/eye/hand capabilities and honor option overrides', () => {
    const avp = new XRDevice(appleVisionPro);
    expect(avp.visibilityMask).toBe(appleVisionProVisibilityMask);
    expect(avp.gaze).toBeDefined();
    expect(avp.fovy).toBeCloseTo(degrees(73));

    const avpOverride = new XRDevice(appleVisionPro, {
      fovy: degrees(85),
      ipd: 0.068,
    });
    expect(avpOverride.fovy).toBeCloseTo(degrees(85));
    expect(avpOverride.ipd).toBeCloseTo(0.068);

    const galaxy = new XRDevice(samsungGalaxyXR);
    expect(galaxy.gaze).toBeDefined();
    expect(galaxy.supportedFeatures).toContain('eye-tracking');
    expect(galaxy.supportedFeatures).toContain('depth-sensing');
    expect(galaxy.fovy).toBeCloseTo(degrees(100));
  });
});
