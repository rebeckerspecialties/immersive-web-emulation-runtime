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
 * Apple Vision Pro optical bounds (~100° horizontal × ~73° vertical).
 */
export const appleVisionProVisibilityMask: XRVisibilityMask = {
  left: {
    angleLeft: degrees(50),
    angleRight: degrees(50),
    angleUp: degrees(36.5),
    angleDown: degrees(36.5),
  },
  right: {
    angleLeft: degrees(50),
    angleRight: degrees(50),
    angleUp: degrees(36.5),
    angleDown: degrees(36.5),
  },
};

/**
 * Apple Vision Pro (visionOS Safari WebXR): ~3660×3200 Micro-OLED per eye,
 * 90/96/100 Hz, hand + gaze/pinch interaction with no tracked handheld controllers.
 */
export const appleVisionPro: XRDeviceConfig = {
  name: 'Apple Vision Pro',
  controllerConfig: undefined,
  supportedSessionModes: ['inline', 'immersive-vr', 'immersive-ar'],
  supportedFeatures: [
    'viewer',
    'local',
    'local-floor',
    'unbounded',
    'hand-tracking',
    'gaze-tracking',
    'layers',
  ],
  supportedFrameRates: [90, 96, 100],
  isSystemKeyboardSupported: true,
  internalNominalFrameRate: 90,
  environmentBlendModes: {
    ['immersive-vr']: XREnvironmentBlendMode.Opaque,
    ['immersive-ar']: XREnvironmentBlendMode.AlphaBlend,
  },
  interactionMode: XRInteractionMode.WorldSpace,
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  recommendedEyeWidth: 3660,
  recommendedEyeHeight: 3200,
  defaultIpd: 0.063,
  defaultFovY: degrees(73),
  visibilityMask: appleVisionProVisibilityMask,
};
