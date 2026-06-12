import { NativeModule, requireNativeModule } from 'expo';

import { WiraWaltidWrapperModuleEvents } from './WiraWaltidWrapper.types';
import type { WiraWaltidWrapperModuleSharedObject } from './WiraWaltidWrapperModuleSharedObject';

declare class WiraWaltidWrapperModule extends NativeModule<WiraWaltidWrapperModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
  WiraWaltidWrapperModuleSharedObject: typeof WiraWaltidWrapperModuleSharedObject;
}

export default requireNativeModule<WiraWaltidWrapperModule>('WiraWaltidWrapper');
