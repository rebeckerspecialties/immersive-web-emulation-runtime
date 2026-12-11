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
import { samsungGalaxyXRController } from '../controller/samsung.js';

import type { XRDeviceConfig } from '../../XRDeviceBase.js';

const degrees = (value: number): number => (value * Math.PI) / 180;

/**
 * Samsung Galaxy XR (Android XR): Dual 3552×3840 Sony Micro-OLED panels,
 * ~109° horizontal × 100° vertical FOV, 60/72/90 Hz, hand/eye/controller input.
 */
export const samsungGalaxyXR: XRDeviceConfig = {
  name: 'Samsung Galaxy XR',
  controllerConfig: samsungGalaxyXRController,
  supportedSessionModes: ['inline', 'immersive-vr', 'immersive-ar'],
  supportedFeatures: [
    'viewer',
    'local',
    'local-floor',
    'bounded-floor',
    'unbounded',
    'anchors',
    'plane-detection',
    'mesh-detection',
    'hit-test',
    'hand-tracking',
    'gaze-tracking',
    'eye-tracking',
    'depth-sensing',
    'layers',
  ],
  supportedFrameRates: [60, 72, 90],
  isSystemKeyboardSupported: true,
  internalNominalFrameRate: 72,
  environmentBlendModes: {
    ['immersive-vr']: XREnvironmentBlendMode.Opaque,
    ['immersive-ar']: XREnvironmentBlendMode.AlphaBlend,
  },
  interactionMode: XRInteractionMode.WorldSpace,
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; SM-I610) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 VR Safari/537.36',
  recommendedEyeWidth: 3552,
  recommendedEyeHeight: 3840,
  defaultIpd: 0.063,
  defaultFovY: degrees(100),
};
