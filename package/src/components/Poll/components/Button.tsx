import type { StyleProp, ViewStyle } from 'react-native';

import type { LocalMessage, Poll, PollOptionResponseData } from 'stream-chat';

import type { ButtonProps } from '../../ui';
import { Button } from '../../ui';

export type PollButtonProps = {
  onPress?: ({ message, poll }: { message: LocalMessage; poll: Poll }) => void;
};

export type PollVoteButtonProps = {
  /**
   * Renders with the incoming chat tokens regardless of poll ownership. Set it outside a message
   * bubble, such as in the full-options list.
   */
  forceIncoming?: boolean;
  option: PollOptionResponseData;
  style?: StyleProp<ViewStyle>;
} & Pick<PollButtonProps, 'onPress'>;

export type GenericPollButtonProps = Partial<ButtonProps>;

export const GenericPollButton = ({
  variant = 'secondary',
  type = 'ghost',
  onPress,
  label,
  style,
  size = 'sm',
  ...rest
}: GenericPollButtonProps) => {
  return (
    <Button
      variant={variant}
      type={type}
      label={label}
      onPress={onPress}
      size={size}
      style={style}
      {...rest}
    />
  );
};
