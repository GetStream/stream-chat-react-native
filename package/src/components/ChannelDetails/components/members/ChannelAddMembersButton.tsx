import { useCallback, useState } from 'react';

import { useChannelDetailsContext } from '../../../../contexts/channelDetailsContext/channelDetailsContext';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { useTranslationContext } from '../../../../contexts/translationContext/TranslationContext';
import { useCanAddMembersToChannel } from '../../../../hooks/useCanAddMembersToChannel';
import type { ButtonProps } from '../../../ui/Button/Button';
import { Button } from '../../../ui/Button/Button';
import { ChannelDetailsModal } from '../modal/Modal';

export type ChannelAddMembersButtonProps = {
  /** Overrides the default behavior, which opens the add-members modal. */
  onPress?: () => void;
  /** Style forwarded to the underlying `Button`. */
  style?: ButtonProps['style'];
  testID?: string;
  variant?: 'icon' | 'text';
};

export const ChannelAddMembersButton = ({
  onPress,
  style,
  testID,
  variant = 'text',
}: ChannelAddMembersButtonProps) => {
  const { channel } = useChannelDetailsContext();
  const { ChannelAddMembersForm, icons } = useComponentsContext();
  const { t } = useTranslationContext();
  const isVisible = useCanAddMembersToChannel(channel);
  const [isAddMembersVisible, setAddMembersVisible] = useState(false);

  // With a custom `onPress` the consumer owns the modal, so the built-in one is not rendered.
  const usesDefaultModal = !onPress;

  const handlePress = useCallback(() => {
    if (onPress) {
      onPress();
      return;
    }
    setAddMembersVisible(true);
  }, [onPress]);

  const handleClose = useCallback(() => setAddMembersVisible(false), []);

  if (!isVisible) {
    return null;
  }

  return (
    <>
      {variant === 'icon' ? (
        <Button
          accessibilityLabelKey='channelDetails.addMembers.accessibilityLabel'
          iconOnly
          LeadingIcon={icons.UserAdd}
          onPress={handlePress}
          size='md'
          style={style}
          testID={testID}
          type='outline'
          variant='secondary'
        />
      ) : (
        <Button
          accessibilityLabelKey='channelDetails.addMembers.accessibilityLabel'
          label={t('channelDetails.addMembers.label', 'Add')}
          onPress={handlePress}
          size='sm'
          style={style}
          testID={testID}
          type='outline'
          variant='secondary'
        />
      )}
      {usesDefaultModal ? (
        <ChannelDetailsModal onClose={handleClose} visible={isAddMembersVisible}>
          <ChannelAddMembersForm onClose={handleClose} />
        </ChannelDetailsModal>
      ) : null}
    </>
  );
};
