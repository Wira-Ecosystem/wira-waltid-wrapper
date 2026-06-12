import { NativeModule, requireNativeModule } from 'expo';

import { WiraWaltidWrapperModuleEvents } from './WiraWaltidWrapper.types';
import type { WiraWaltidWrapperModuleSharedObject } from './WiraWaltidWrapperModuleSharedObject';

declare class WiraWaltidWrapperModule extends NativeModule<WiraWaltidWrapperModuleEvents> {
  // Key Services
  generateKey(): Promise<string>;

  // DID services
  initDidService(): Promise<void>;
  generateDidFromKey(jwkKey: string): Promise<string>;

  // OID4VC
  claimVc(offerUrl: string, jwkKey: string, didDocument: string): Promise<string>;

  // OID4VP
  presentCredential(openid4vpUrl: string, holderDid: string, holderKeyJwk: string, credentialsJsonList: string): Promise<string>;

  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
  WiraWaltidWrapperModuleSharedObject: typeof WiraWaltidWrapperModuleSharedObject;
}

export default requireNativeModule<WiraWaltidWrapperModule>('WiraWaltidWrapper');
