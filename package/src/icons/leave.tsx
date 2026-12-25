import type React from 'react';
import { I18nManager } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import type { IconProps } from './utils/base';

export const ArrowBoxLeft: React.FC<IconProps> = (props) => (
  <Svg viewBox='0 0 20 20' fill='none' {...props}>
    <G transform={I18nManager.isRTL ? 'matrix(-1 0 0 1 20 0)' : undefined}>
      <Path
        d='M8.75 3.125H3.75V16.875H8.75M8.75 10H17.5M17.5 10L14.375 6.875M17.5 10L14.375 13.125'
        strokeWidth={1.5}
        strokeLinecap='round'
        strokeLinejoin='round'
        {...props}
      />
    </G>
  </Svg>
);
