import { registerWebModule, NativeModule } from 'expo';

import { WiraWaltidWrapperModuleEvents } from './WiraWaltidWrapper.types';

// WiraWaltidWrapperModule is not available on the web platform.
class WiraWaltidWrapperModule extends NativeModule<WiraWaltidWrapperModuleEvents> {}

export default registerWebModule(WiraWaltidWrapperModule, 'WiraWaltidWrapperModule');
