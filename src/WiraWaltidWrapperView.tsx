import { requireNativeView } from 'expo';
import * as React from 'react';

import { WiraWaltidWrapperViewProps } from './WiraWaltidWrapper.types';

const NativeView: React.ComponentType<WiraWaltidWrapperViewProps> = requireNativeView('WiraWaltidWrapper');

export default function WiraWaltidWrapperView(props: WiraWaltidWrapperViewProps) {
  return <NativeView {...props} />;
}
