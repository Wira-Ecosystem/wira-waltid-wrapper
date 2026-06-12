import { requireNativeView } from 'expo';
import { type PrimitiveBaseProps } from '@expo/ui/jetpack-compose';
import { createViewModifierEventListener } from '@expo/ui/jetpack-compose/modifiers';
import * as React from 'react';

export interface WiraWaltidWrapperComposeViewProps extends PrimitiveBaseProps {
  title: string;
  children?: React.ReactNode;
}

const NativeWiraWaltidWrapperComposeView = requireNativeView<WiraWaltidWrapperComposeViewProps>(
  'WiraWaltidWrapper',
  'WiraWaltidWrapperComposeView'
);

export default function WiraWaltidWrapperComposeView({
  modifiers,
  ...rest
}: WiraWaltidWrapperComposeViewProps) {
  return (
    <NativeWiraWaltidWrapperComposeView
      modifiers={modifiers}
      {...(modifiers ? createViewModifierEventListener(modifiers) : undefined)}
      {...rest}
    />
  );
}
