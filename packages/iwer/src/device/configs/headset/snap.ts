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
 * Snap Spectacles (5th Gen / SnapOS) optical waveguide bounds: 46° diagonal
 * square waveguide (~32.5° horizontal × ~32.5° vertical at 37 PPD -> ~1200×1200 per eye).
 */
export const snapSpectaclesVisibilityMask: XRVisibilityMask = {
  left: {
    angleLeft: degrees(16.25),
    angleRight: degrees(16.25),
    angleUp: degrees(16.25),
    angleDown: degrees(16.25),
  },
  right: {
    angleLeft: degrees(16.25),
    angleRight: degrees(16.25),
    angleUp: degrees(16.25),
    angleDown: degrees(16.25),
  },
};

/**
 * Snap Spectacles (SnapOS WebXR): Optical see-through LCoS binocular waveguides,
 * 46° diagonal FOV (37 PPD, 1200×1200 per eye), additive AR blend, hand-tracking-first input.
 */
export const snapSpectacles: XRDeviceConfig = {
  name: 'Snap Spectacles',
  controllerConfig: undefined,
  supportedSessionModes: ['inline', 'immersive-ar'],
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
  supportedFrameRates: [60, 120],
  isSystemKeyboardSupported: false,
  internalNominalFrameRate: 60,
  environmentBlendModes: {
    ['immersive-ar']: XREnvironmentBlendMode.Additive,
  },
  interactionMode: XRInteractionMode.WorldSpace,
  userAgent:
    'Mozilla/5.0 (Linux; Android 14; Spectacles) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.6533.72 Mobile Safari/537.36',
  recommendedEyeWidth: 1200,
  recommendedEyeHeight: 1200,
  defaultIpd: 0.063,
  defaultFovY: degrees(32.5),
  visibilityMask: snapSpectaclesVisibilityMask,
};
