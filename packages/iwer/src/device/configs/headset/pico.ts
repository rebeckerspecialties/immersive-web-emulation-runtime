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
import { pico4Controller, pico4UltraController } from '../controller/pico.js';

import type { XRDeviceConfig } from '../../XRDeviceBase.js';
import type { XRVisibilityMask } from '../../XRVisibilityMask.js';

const degrees = (value: number): number => (value * Math.PI) / 180;

/**
 * Pico 4 / Pico 4 Ultra symmetric optical bounds (~104° H × 104° V, ~105° diagonal).
 */
export const pico4VisibilityMask: XRVisibilityMask = {
  left: {
    angleLeft: degrees(52),
    angleRight: degrees(52),
    angleUp: degrees(52),
    angleDown: degrees(52),
  },
  right: {
    angleLeft: degrees(52),
    angleRight: degrees(52),
    angleUp: degrees(52),
    angleDown: degrees(52),
  },
};

export const pico4: XRDeviceConfig = {
  name: 'Pico 4',
  controllerConfig: pico4Controller,
  supportedSessionModes: ['inline', 'immersive-vr', 'immersive-ar'],
  supportedFeatures: [
    'viewer',
    'local',
    'local-floor',
    'bounded-floor',
    'unbounded',
    'anchors',
    'plane-detection',
    'hit-test',
    'hand-tracking',
    'layers',
  ],
  supportedFrameRates: [72, 90],
  isSystemKeyboardSupported: true,
  internalNominalFrameRate: 72,
  environmentBlendModes: {
    ['immersive-vr']: XREnvironmentBlendMode.Opaque,
    ['immersive-ar']: XREnvironmentBlendMode.AlphaBlend,
  },
  interactionMode: XRInteractionMode.WorldSpace,
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64; Pico 4) AppleWebKit/537.36 (KHTML, like Gecko) PicoBrowser/5.0.0 Chrome/126.0.6478.122 VR Safari/537.36',
  recommendedEyeWidth: 2160,
  recommendedEyeHeight: 2160,
  defaultIpd: 0.063,
  defaultFovY: degrees(104),
};

export const pico4Ultra: XRDeviceConfig = {
  name: 'Pico 4 Ultra',
  controllerConfig: pico4UltraController,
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
    'depth-sensing',
    'layers',
  ],
  supportedFrameRates: [72, 90],
  isSystemKeyboardSupported: true,
  internalNominalFrameRate: 90,
  environmentBlendModes: {
    ['immersive-vr']: XREnvironmentBlendMode.Opaque,
    ['immersive-ar']: XREnvironmentBlendMode.AlphaBlend,
  },
  interactionMode: XRInteractionMode.WorldSpace,
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64; Pico 4 Ultra) AppleWebKit/537.36 (KHTML, like Gecko) PicoBrowser/5.11.0 Chrome/126.0.6478.122 VR Safari/537.36',
  recommendedEyeWidth: 2032,
  recommendedEyeHeight: 2245,
  defaultIpd: 0.063,
  defaultFovY: degrees(104),
};
