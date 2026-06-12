import { SharedObject, useReleasingSharedObject } from 'expo-modules-core';

import WiraWaltidWrapperModule from './WiraWaltidWrapperModule';

export declare class WiraWaltidWrapperModuleSharedObject extends SharedObject {
  count: number;
}

/**
 * Creates a new WiraWaltidWrapperModuleSharedObject instance.
 * You are responsible for releasing it from memory by calling `release()` when done.
 */
export function createWiraWaltidWrapperModuleSharedObject(): WiraWaltidWrapperModuleSharedObject {
  return new WiraWaltidWrapperModule.WiraWaltidWrapperModuleSharedObject();
}

/**
 * A hook that creates a WiraWaltidWrapperModuleSharedObject instance and automatically
 * releases it when the component unmounts.
 */
export function useWiraWaltidWrapperModuleSharedObject(): WiraWaltidWrapperModuleSharedObject {
  return useReleasingSharedObject(() => new WiraWaltidWrapperModule.WiraWaltidWrapperModuleSharedObject(), []);
}
