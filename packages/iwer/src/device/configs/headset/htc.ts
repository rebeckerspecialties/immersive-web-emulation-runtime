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
import { htcViveFocus3Controller } from '../controller/htc.js';

import type { XRDeviceConfig } from '../../XRDeviceBase.js';

const degrees = (value: number): number => (value * Math.PI) / 180;

export const htcViveXrElite: XRDeviceConfig = {
  name: 'HTC Vive XR Elite',
  controllerConfig: htcViveFocus3Controller,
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
    'layers',
  ],
  supportedFrameRates: [90],
  isSystemKeyboardSupported: true,
  internalNominalFrameRate: 90,
  environmentBlendModes: {
    ['immersive-vr']: XREnvironmentBlendMode.Opaque,
    ['immersive-ar']: XREnvironmentBlendMode.AlphaBlend,
  },
  interactionMode: XRInteractionMode.WorldSpace,
  userAgent:
    'Mozilla/5.0 (Linux; Android 12; VIVE XR Series) AppleWebKit/537.36 (KHTML, like Gecko) ViveBrowser/2.0.0 Chrome/126.0.6478.122 Mobile VR Safari/537.36',
  recommendedEyeWidth: 1920,
  recommendedEyeHeight: 1920,
  defaultIpd: 0.063,
  defaultFovY: degrees(92),
};
