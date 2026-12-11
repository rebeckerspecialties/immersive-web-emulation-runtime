/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
  XREnvironmentBlendMode,
  XRInteractionMode,
} from '../../../session/XRSession.js';

import type { XRDeviceConfig } from '../../XRDeviceBase.js';
import type { XRVisibilityMask } from '../../XRVisibilityMask.js';

const degrees = (value: number): number => (value * Math.PI) / 180;

/**
 * XREAL Aura optical see-through prism bounds: 70° diagonal across 16:10 (1920×1200)
 * (~60° horizontal × ~37.5° vertical, ~32 PPD).
 */
export const xrealAuraVisibilityMask: XRVisibilityMask = {
  left: {
    angleLeft: degrees(30),
    angleRight: degrees(30),
    angleUp: degrees(18.75),
    angleDown: degrees(18.75),
  },
  right: {
    angleLeft: degrees(30),
    angleRight: degrees(30),
    angleUp: degrees(18.75),
    angleDown: degrees(18.75),
  },
};

/**
 * XREAL Aura (Android XR optical see-through glasses): Dual 1920×1200 Sony Micro-OLED,
 * 70° diagonal prism optics, up to 120 Hz, hand tracking and optical additive AR blend.
 */
export const xrealAura: XRDeviceConfig = {
  name: 'XREAL Aura',
  controllerConfig: undefined,
  supportedSessionModes: ['inline', 'immersive-ar', 'immersive-vr'],
  supportedFeatures: [
    'viewer',
    'local',
    'local-floor',
    'unbounded',
    'anchors',
    'plane-detection',
    'hit-test',
    'hand-tracking',
    'layers',
  ],
  supportedFrameRates: [60, 72, 90, 120],
  isSystemKeyboardSupported: true,
  internalNominalFrameRate: 90,
  environmentBlendModes: {
    ['immersive-ar']: XREnvironmentBlendMode.Additive,
    ['immersive-vr']: XREnvironmentBlendMode.Opaque,
  },
  interactionMode: XRInteractionMode.WorldSpace,
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; XREAL Aura) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile VR Safari/537.36',
  recommendedEyeWidth: 1920,
  recommendedEyeHeight: 1200,
  defaultIpd: 0.063,
  defaultFovY: degrees(37.5),
  visibilityMask: xrealAuraVisibilityMask,
};
