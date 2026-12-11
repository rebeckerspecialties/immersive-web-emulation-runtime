/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { GamepadConfig, GamepadMappingType } from '../../../gamepad/Gamepad.js';

import type { XRControllerConfig } from '../../XRController.js';

const viveFocus3GamepadLeft: GamepadConfig = {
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

const viveFocus3GamepadRight: GamepadConfig = {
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

export const htcViveFocus3Controller: XRControllerConfig = {
  profileId: 'htc-vive-focus-3',
  fallbackProfileIds: ['generic-trigger-squeeze-thumbstick'],
  layout: {
    left: {
      gamepad: viveFocus3GamepadLeft,
      numHapticActuators: 1,
    },
    right: {
      gamepad: viveFocus3GamepadRight,
      numHapticActuators: 1,
    },
  },
};
