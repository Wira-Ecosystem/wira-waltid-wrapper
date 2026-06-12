import { requireNativeView } from 'expo';
import { type CommonViewModifierProps } from '@expo/ui/swift-ui';
import { createViewModifierEventListener } from '@expo/ui/swift-ui/modifiers';
import * as React from 'react';

export interface WiraWaltidWrapperSwiftUIViewProps extends CommonViewModifierProps {
  title: string;
  children?: React.ReactNode;
}

const NativeWiraWaltidWrapperSwiftUIView = requireNativeView<WiraWaltidWrapperSwiftUIViewProps>(
  'WiraWaltidWrapper',
  'WiraWaltidWrapperSwiftUIView'
);

export default function WiraWaltidWrapperSwiftUIView({
  modifiers,
  ...rest
}: WiraWaltidWrapperSwiftUIViewProps) {
  return (
    <NativeWiraWaltidWrapperSwiftUIView
      modifiers={modifiers}
      {...(modifiers ? createViewModifierEventListener(modifiers) : undefined)}
      {...rest}
    />
  );
}
