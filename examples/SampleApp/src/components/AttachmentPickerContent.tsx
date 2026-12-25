import { useCallback, useState } from 'react';

import type { AttachmentPickerContentProps } from 'stream-chat-react-native';
import {
  asDynamicKey,
  AttachmentPickerContent,
  AttachmentPickerGenericContent,
  useAttachmentPickerState,
  useStableCallback,
  useTheme,
  useTranslationContext,
} from 'stream-chat-react-native';

import { LiveLocationCreateModal } from './LocationSharing/CreateLocationModal.tsx';

import { ShareLocationIcon } from '../icons/ShareLocationIcon.tsx';

export const CustomAttachmentPickerContent = (props: AttachmentPickerContentProps) => {
  const [modalVisible, setModalVisible] = useState(false);
  const { selectedPicker } = useAttachmentPickerState();
  const { t } = useTranslationContext();
  const {
    theme: { semantics },
  } = useTheme();

  const Icon = useCallback(
    () => <ShareLocationIcon width={32} height={32} stroke={semantics.textTertiary} />,
    [semantics.textTertiary],
  );

  const onRequestClose = () => {
    setModalVisible(false);
  };

  const onOpenModal = useStableCallback(() => {
    setModalVisible(true);
  });

  if (selectedPicker === 'location') {
    return (
      <>
        <AttachmentPickerGenericContent
          Icon={Icon}
          onPress={onOpenModal}
          height={props.height}
          buttonText={t(asDynamicKey('sampleApp.locationSharing.share.label'), 'Share Location')}
          description={t(
            asDynamicKey('sampleApp.locationSharing.share.description'),
            'Share your location with everyone',
          )}
        />
        {modalVisible ? (
          <LiveLocationCreateModal visible={modalVisible} onRequestClose={onRequestClose} />
        ) : null}
      </>
    );
  }

  return <AttachmentPickerContent {...props} />;
};
