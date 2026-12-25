import type { ImageResizeMode } from 'react-native';

import { type Attachment, isLocalUploadAttachment } from 'stream-chat';

import type { Thumbnail } from './types';

import type { ChatConfigContextValue } from '../../../../contexts/chatConfigContext/ChatConfigContext';

import { getResizedImageUrl } from '../../../../utils/getResizedImageUrl';
import { getUrlOfImageAttachment } from '../../../../utils/getUrlOfImageAttachment';

export type BuildThumbnailProps = Pick<ChatConfigContextValue, 'resizableCDNHosts'> & {
  height: number;
  image: Attachment;
  width: number;
  resizeMode?: ImageResizeMode;
  flex?: number;
};

export function buildThumbnail({
  height,
  image,
  resizableCDNHosts,
  resizeMode,
  width,
  flex,
}: BuildThumbnailProps): Thumbnail {
  const { original_height: originalImageHeight, original_width: originalImageWidth } = image;

  // Resizes only when the original image is larger than the thumbnail container.
  const shouldResize =
    originalImageHeight && originalImageWidth
      ? originalImageHeight + originalImageWidth > height + width
      : true;
  // Falls back to the local preview while the upload is in flight (see `getUrlOfImageAttachment`).
  const imageUrl = getUrlOfImageAttachment(image) as string;
  const localId = isLocalUploadAttachment(image) ? image.localMetadata.id : undefined;

  return {
    flex,
    localId,
    resizeMode: resizeMode
      ? resizeMode
      : ((image.original_height && image.original_width ? 'contain' : 'cover') as ImageResizeMode),
    thumb_url:
      image.thumb_url && shouldResize
        ? getResizedImageUrl({
            height,
            resizableCDNHosts,
            url: image.thumb_url,
            width,
          })
        : image.thumb_url,
    type: image.type,
    url: shouldResize
      ? getResizedImageUrl({
          height,
          resizableCDNHosts,
          url: imageUrl,
          width,
        })
      : imageUrl,
  };
}
