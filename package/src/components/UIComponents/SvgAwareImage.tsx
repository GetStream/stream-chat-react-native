import type { ImageProps } from 'react-native';
import { Image, View } from 'react-native';

import { SvgUri } from 'react-native-svg';

import { useIsSvg } from '../../hooks/useIsSvg';

const getSourceUri = (source: ImageProps['source']): string | undefined => {
  if (!source || typeof source !== 'object' || Array.isArray(source) || !('uri' in source)) {
    return undefined;
  }
  return source.uri;
};

/**
 * Default `ImageComponent`: RN's `Image` for raster sources, `SvgUri` from `react-native-svg` for
 * SVG URIs (`.svg` or `image/svg+xml` data URIs). A custom `ImageComponent` must handle SVG itself.
 */
export const SvgAwareImage = (props: ImageProps) => {
  const uri = getSourceUri(props.source);
  const isSvg = useIsSvg(uri);

  if (!isSvg || !uri) {
    return <Image {...props} />;
  }

  const { accessibilityLabel, onError, onLoad, onLoadEnd, style, testID } = props;

  return (
    <View accessibilityLabel={accessibilityLabel} style={style} testID={testID}>
      <SvgUri
        height='100%'
        onError={(error) => {
          onError?.({ nativeEvent: { error } } as never);
          onLoadEnd?.();
        }}
        onLoad={() => {
          onLoad?.({} as never);
          onLoadEnd?.();
        }}
        uri={uri}
        width='100%'
      />
    </View>
  );
};
