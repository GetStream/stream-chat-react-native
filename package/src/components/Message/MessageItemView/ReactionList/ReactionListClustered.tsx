import React, { Fragment, useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, Text } from 'react-native';

import { ReactionListItemWrapper } from './ReactionListItemWrapper';

import { useA11yLabel } from '../../../../a11y/hooks/useA11yLabel';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import type { MessageContextValue } from '../../../../contexts/messageContext/MessageContext';
import { useMessageContext } from '../../../../contexts/messageContext/MessageContext';
import type { MessagesContextValue } from '../../../../contexts/messagesContext/MessagesContext';
import { useMessagesContext } from '../../../../contexts/messagesContext/MessagesContext';
import { useTheme } from '../../../../contexts/themeContext/ThemeContext';

import type { IconProps } from '../../../../icons/utils/base';

import { primitives } from '../../../../theme';
import type { ReactionData } from '../../../../utils/utils';
import { HiddenA11yText } from '../../../Accessibility/HiddenA11yText';

type Props = Pick<IconProps, 'pathFill' | 'style' | 'testID'> & {
  size: number;
  type: string;
  supportedReactions?: ReactionData[];
};

const Icon = ({ size, style, supportedReactions, testID, type }: Props) => {
  const { icons } = useComponentsContext();
  const ReactionIcon =
    supportedReactions?.find((reaction) => reaction.type === type)?.Icon || icons.Unknown;

  return <ReactionIcon size={size} style={style} testID={testID} />;
};

export type ReactionListClusteredPropsWithContext = Partial<
  Pick<
    MessageContextValue,
    'hasReactions' | 'onPress' | 'onPressIn' | 'preventPress' | 'reactions' | 'showReactionsOverlay'
  >
> &
  Partial<Pick<MessagesContextValue, 'supportedReactions'>> & {
    containerStyle?: StyleProp<ViewStyle>;
    accessibilityLabel?: string;
  };

export const ReactionListClusteredWithContext = (props: ReactionListClusteredPropsWithContext) => {
  const {
    hasReactions,
    onPress,
    onPressIn,
    preventPress,
    reactions,
    showReactionsOverlay,
    supportedReactions,
    containerStyle,
    accessibilityLabel,
  } = props;

  const {
    theme: {
      messageItemView: {
        reactionListClustered: { icon },
      },
    },
  } = useTheme();
  const styles = useStyles();
  const accessibilityHint = useA11yLabel('message.reactionList.viewHint.accessibilityLabel');
  const youReacted = useA11yLabel('message.reactionList.youReacted.accessibilityLabel');
  const supportedReactionTypes = supportedReactions?.map(
    (supportedReaction) => supportedReaction.type,
  );
  const totalReactionCount =
    reactions?.reduce((total, reaction) => total + (reaction.count ?? 0), 0) ?? 0;
  const reactionsCountText =
    totalReactionCount < 99 ? totalReactionCount : `+${totalReactionCount}`;
  const totalReactionsA11yText = useA11yLabel('message.reactionList.total.accessibilityLabel', {
    count: totalReactionCount,
  });

  const hasSupportedReactions = reactions?.some((reaction) =>
    supportedReactionTypes?.includes(reaction.type),
  );

  if (!hasSupportedReactions || !hasReactions) {
    return null;
  }

  return (
    <ReactionListItemWrapper
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      disabled={preventPress}
      onPress={(event) => {
        if (onPress) {
          onPress({
            defaultHandler: () => {
              if (showReactionsOverlay) {
                showReactionsOverlay(undefined);
              }
            },
            emitter: 'reactionList',
            event,
          });
        }
      }}
      onPressIn={(event) => {
        if (onPressIn) {
          onPressIn({
            defaultHandler: () => {
              if (showReactionsOverlay) {
                showReactionsOverlay(undefined);
              }
            },
            emitter: 'reactionList',
            event,
          });
        }
      }}
      style={containerStyle}
    >
      {reactions?.slice(0, 4).map((reaction) => (
        <Fragment key={reaction.type}>
          <Icon
            size={icon.size}
            style={[styles.iconStyle, icon.style]}
            supportedReactions={supportedReactions}
            testID={`reaction-list-item-${reaction.type}`}
            type={reaction.type}
          />
          {reaction.own ? <HiddenA11yText label={youReacted} /> : null}
        </Fragment>
      ))}
      {totalReactionCount > 1 ? (
        <Text accessibilityLabel={totalReactionsA11yText} style={styles.reactionCount}>
          {reactionsCountText}
        </Text>
      ) : null}
    </ReactionListItemWrapper>
  );
};

const areEqual = (
  prevProps: ReactionListClusteredPropsWithContext,
  nextProps: ReactionListClusteredPropsWithContext,
) => {
  const { hasReactions: prevHasReactions, reactions: prevReactions } = prevProps;
  const { hasReactions: nextHasReactions, reactions: nextReactions } = nextProps;

  const hasReactionsEqual = prevHasReactions === nextHasReactions;
  if (!hasReactionsEqual) {
    return false;
  }

  const reactionsEqual =
    prevReactions?.length === nextReactions?.length &&
    (prevReactions || []).every((reaction, index) => {
      const nextReaction = nextReactions?.[index];

      return (
        reaction.type === nextReaction?.type &&
        reaction.count === nextReaction?.count &&
        reaction.own === nextReaction?.own
      );
    });
  if (!reactionsEqual) {
    return false;
  }

  return true;
};

const MemoizedReactionListClustered = React.memo(
  ReactionListClusteredWithContext,
  areEqual,
) as typeof ReactionListClusteredWithContext;

export type ReactionListClusteredProps = Partial<ReactionListClusteredPropsWithContext>;

export const ReactionListClustered = (props: ReactionListClusteredProps) => {
  const { hasReactions, onPress, onPressIn, preventPress, reactions, showReactionsOverlay } =
    useMessageContext();
  const { supportedReactions } = useMessagesContext();

  return (
    <MemoizedReactionListClustered
      {...{
        hasReactions,
        onPress,
        onPressIn,
        preventPress,
        reactions,
        showReactionsOverlay,
        supportedReactions,
      }}
      {...props}
    />
  );
};

const useStyles = () => {
  const {
    theme: {
      semantics,
      messageItemView: {
        reactionListClustered: { contentContainer, reactionCount, iconStyle },
      },
    },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        contentContainer: {
          ...contentContainer,
        },
        reactionCount: {
          color: semantics.reactionText,
          fontSize: primitives.typographyFontSizeXxs,
          fontWeight: primitives.typographyFontWeightBold,
          lineHeight: primitives.typographyLineHeightTight,
          ...reactionCount,
        },
        iconStyle: {
          ...iconStyle,
        },
      }),
    [semantics, reactionCount, iconStyle, contentContainer],
  );
};
