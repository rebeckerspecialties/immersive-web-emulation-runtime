/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { GamepadConfig, GamepadMappingType } from '../../../gamepad/Gamepad.js';

import type { XRControllerConfig } from '../../XRController.js';

const samsungGamepadLeft: GamepadConfig = {
  mapping: GamepadMappingType.XRStandard,
  buttons: [
    { id: 'trigger', type: 'analog', eventTrigger: 'select' },
    { id: 'squeeze', type: 'analog', eventTrigger: 'squeeze' },
    null,
    { id: 'thumbstick', type: 'binary' },
    { id: 'x-button', type: 'binary' },
    { id: 'y-button', type: 'binary' },
  ],
  axes: [
    null,
    null,
    { id: 'thumbstick', type: 'x-axis' },
    { id: 'thumbstick', type: 'y-axis' },
  ],
};

const samsungGamepadRight: GamepadConfig = {
  mapping: GamepadMappingType.XRStandard,
  buttons: [
    { id: 'trigger', type: 'analog', eventTrigger: 'select' },
    { id: 'squeeze', type: 'analog', eventTrigger: 'squeeze' },
    null,
    { id: 'thumbstick', type: 'binary' },
    { id: 'a-button', type: 'binary' },
    { id: 'b-button', type: 'binary' },
  ],
  axes: [
    null,
    null,
    { id: 'thumbstick', type: 'x-axis' },
    { id: 'thumbstick', type: 'y-axis' },
  ],
};

export const samsungGalaxyXRController: XRControllerConfig = {
  profileId: 'samsung-galaxyxr',
  fallbackProfileIds: ['generic-trigger-squeeze-thumbstick'],
  layout: {
    left: {
      gamepad: samsungGamepadLeft,
      numHapticActuators: 1,
    },
    right: {
      gamepad: samsungGamepadRight,
      numHapticActuators: 1,
    },
  },
};
