import { createModifier, type ModifierConfig } from '@expo/ui/jetpack-compose/modifiers';

export const wiraWaltidWrapperComposeModifier = (params: {
  color?: number;
  width?: number;
  cornerRadius?: number;
}): ModifierConfig => createModifier('wiraWaltidWrapperComposeModifier', params);
