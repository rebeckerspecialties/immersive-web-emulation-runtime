/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { GamepadConfig, GamepadMappingType } from '../../../gamepad/Gamepad.js';

import type { XRControllerConfig } from '../../XRController.js';

const picoGamepadLeft: GamepadConfig = {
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

const picoGamepadRight: GamepadConfig = {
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

export const pico4Controller: XRControllerConfig = {
  profileId: 'pico-4',
  fallbackProfileIds: ['generic-trigger-squeeze-thumbstick'],
  layout: {
    left: {
      gamepad: picoGamepadLeft,
      numHapticActuators: 1,
    },
    right: {
      gamepad: picoGamepadRight,
      numHapticActuators: 1,
    },
  },
};

export const pico4UltraController: XRControllerConfig = {
  profileId: 'pico-4u',
  fallbackProfileIds: ['pico-4', 'generic-trigger-squeeze-thumbstick'],
  layout: {
    left: {
      gamepad: picoGamepadLeft,
      numHapticActuators: 1,
    },
    right: {
      gamepad: picoGamepadRight,
      numHapticActuators: 1,
    },
  },
};
