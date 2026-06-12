import { createModifier, type ModifierConfig } from '@expo/ui/swift-ui/modifiers';

export const wiraWaltidWrapperSwiftUIModifier = (params: {
  color?: string;
  width?: number;
  cornerRadius?: number;
}): ModifierConfig => createModifier('wiraWaltidWrapperSwiftUIModifier', params);
