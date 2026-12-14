import type React from 'react';
import type { PathProps, SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

import { useLegacyColors } from '../theme/useLegacyColors';

export type IconProps = Partial<SvgProps> &
  Omit<RootPathProps, 'd'> & {
    active?: boolean;
    backgroundFill?: SvgProps['fill'];
    dark?: boolean;
    height?: number;
    width?: number;
    scale?: number;
  };
export const RootSvg = (props: IconProps) => {
  const { backgroundFill = 'none', children, height = 24, width = 24 } = props;
  return (
    <Svg fill={backgroundFill} height={height} viewBox='0 0 24 24' width={width} {...props}>
      {children}
    </Svg>
  );
};
export type RootPathProps = {
  d: PathProps['d'];
  pathFill?: SvgProps['fill'];
  pathOpacity?: PathProps['opacity'];
};
export const RootPath: React.FC<RootPathProps> = (props) => {
  const { black } = useLegacyColors();

  const { d, pathFill = black, pathOpacity } = props;
  return <Path clipRule='evenodd' d={d} fill={pathFill} fillRule='evenodd' opacity={pathOpacity} />;
};
