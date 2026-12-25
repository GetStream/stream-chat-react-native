import type React from 'react';
import { type ComponentType, useMemo } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { Pressable } from 'react-native-gesture-handler';

import type { NotificationSeverity, Notification as NotificationType } from 'stream-chat';

import { useNotificationApi } from './hooks/useNotificationApi';
import { getNotificationDisplayMessage } from './notificationTranslations';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import type { IconProps } from '../../icons/utils/base';
import { primitives } from '../../theme';
import { Button } from '../ui/Button';
import { Spinner } from '../UIComponents/Spinner';

/** Direction from which a snackbar enters and exits the screen. */
export type NotificationEntryDirection = 'bottom' | 'left' | 'right' | 'top';
export type NotificationTransitionState = 'enter' | 'exit';

export type NotificationIconProps = {
  /** Notification rendered by the icon slot. */
  notification: NotificationType;
};

/** Visual variant resolved from severity. Notifications without severity use `default`. */
export type NotificationVariant = 'default' | NotificationSeverity;

/**
 * Resolves the visual variant used by the default notification renderer.
 *
 * @param notification The notification to render.
 * @returns The variant of its severity, or `default` without one.
 */
export const getNotificationVariant = (notification: NotificationType): NotificationVariant =>
  notification.severity ?? 'default';

const getNotificationIconComponent = (
  notification: NotificationType,
  icons: ReturnType<typeof useComponentsContext>['icons'],
) => {
  const variant = getNotificationVariant(notification);
  if (variant === 'default') return undefined;

  const IconsByVariant: Partial<Record<NotificationVariant, ComponentType<IconProps> | null>> = {
    error: icons.ExclamationCircle,
    info: null,
    loading: icons.Loading,
    success: icons.Check,
    warning: icons.ExclamationCircle,
  };

  return IconsByVariant[variant] ?? undefined;
};

export const NotificationIcon = ({ notification }: NotificationIconProps) => {
  const { icons } = useComponentsContext();
  const Icon = getNotificationIconComponent(notification, icons);
  const { iconColor, styles } = useNotificationIconStyles();
  if (!Icon) return null;

  return (
    <View style={styles.iconContainer} testID='notification-icon'>
      {notification.severity === 'loading' ? (
        <Spinner color={iconColor} height={20} width={20} />
      ) : (
        <Icon height={20} pathFill={iconColor} stroke={iconColor} width={20} />
      )}
    </View>
  );
};

export type NotificationProps = {
  /** Notification object produced by the Stream Chat notification manager. */
  notification: NotificationType;
  /** Direction used by the surrounding list animation. */
  entryDirection?: NotificationEntryDirection;
  /** Optional icon override for this notification instance. */
  Icon?: React.ComponentType<NotificationIconProps>;
  /** Called instead of the default notification removal behavior. */
  onDismiss?: () => void;
  /** Forces a dismiss button on transient notifications. Persistent ones always show one. */
  showClose?: boolean;
  /** Reserved for custom animated notification implementations. */
  transitionState?: NotificationTransitionState;
};

/** Default snackbar notification renderer used by `NotificationList`. */
export const Notification = ({
  Icon,
  notification,
  onDismiss,
  showClose = false,
}: NotificationProps) => {
  const { icons, NotificationIcon: NotificationIconComponent = NotificationIcon } =
    useComponentsContext();
  const { removeNotification } = useNotificationApi();
  const { t } = useTranslationContext();
  const displayMessage = getNotificationDisplayMessage({ notification, t });
  const ResolvedIcon = Icon ?? NotificationIconComponent;
  const hasResolvedIcon =
    ResolvedIcon === NotificationIcon
      ? !!getNotificationIconComponent(notification, icons)
      : !!ResolvedIcon;
  const { closeIconColor, styles } = useNotificationStyles({ hasResolvedIcon });
  const isPersistent = !notification.duration;
  const closeVisible = showClose || isPersistent;

  const handleDismiss = () => {
    if (onDismiss) {
      onDismiss();
      return;
    }

    removeNotification(notification.id);
  };

  return (
    <View
      accessibilityLiveRegion={notification.severity === 'error' ? 'assertive' : 'polite'}
      accessibilityRole={notification.severity === 'error' ? 'alert' : 'summary'}
      style={styles.container}
      testID='notification'
    >
      <View style={styles.contentContainer}>
        {hasResolvedIcon ? <ResolvedIcon notification={notification} /> : null}
        <Text style={styles.message}>{displayMessage}</Text>
      </View>
      {notification.actions && notification.actions.length > 0 ? (
        <View style={styles.actionsContainer}>
          {notification.actions.map((action, index) => (
            <Button
              accessibilityLabel={action.label}
              inverseTheme
              key={`${action.label}-${index}`}
              label={action.label}
              onPress={action.handler}
              size='sm'
              style={styles.actionButton}
              type='outline'
              variant='secondary'
            />
          ))}
        </View>
      ) : null}
      {closeVisible ? (
        <Pressable
          accessibilityLabel={t('notifications.dismiss.accessibilityLabel', 'Dismiss notification')}
          accessibilityRole='button'
          hitSlop={8}
          onPress={handleDismiss}
          style={({ pressed }) => (pressed ? styles.closeButtonPressed : styles.closeButton)}
          testID='notification-close-button'
        >
          <icons.NewClose height={20} stroke={closeIconColor} width={20} />
        </Pressable>
      ) : null}
    </View>
  );
};

const useNotificationIconStyles = () => {
  const {
    theme: { notification: notificationTheme, semantics },
  } = useTheme();

  return useMemo(() => {
    const baseStyles = StyleSheet.create({
      iconContainer: {
        alignItems: 'center',
        height: 20,
        justifyContent: 'center',
        width: 20,
      },
    });

    return {
      iconColor: semantics.textOnInverse,
      styles: {
        iconContainer: [baseStyles.iconContainer, notificationTheme.iconContainer],
      },
    };
  }, [notificationTheme.iconContainer, semantics]);
};

const useNotificationStyles = ({ hasResolvedIcon }: { hasResolvedIcon: boolean }) => {
  const {
    theme: { notification: notificationTheme, semantics },
  } = useTheme();
  const scheme = useColorScheme();
  const notificationShadow =
    scheme === 'dark' ? primitives.darkElevation3 : primitives.lightElevation3;

  return useMemo(() => {
    const baseStyles = StyleSheet.create({
      actionButton: {
        width: 'auto',
      },
      actionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: primitives.spacingXs,
        marginTop: primitives.spacingXs,
      },
      closeButton: {
        alignItems: 'center',
        borderRadius: primitives.radiusMax,
        height: 24,
        justifyContent: 'center',
        marginLeft: primitives.spacingXs,
        width: 24,
      },
      closeButtonPressed: {
        backgroundColor: semantics.backgroundUtilityPressed,
      },
      container: {
        alignItems: 'flex-start',
        alignSelf: 'center',
        backgroundColor: semantics.backgroundCoreInverse,
        borderRadius: primitives.radius3xl,
        flexDirection: 'row',
        maxWidth: '100%',
        paddingHorizontal: primitives.spacingXs,
        ...notificationShadow,
      },
      contentContainer: {
        alignItems: 'center',
        flexDirection: 'row',
        flexShrink: 1,
        gap: primitives.spacingXs,
        minHeight: 48,
        paddingLeft: hasResolvedIcon ? primitives.spacingXxs : primitives.spacingXs,
        paddingRight: primitives.spacingXs,
        paddingVertical: primitives.spacingXxxs,
      },
      message: {
        color: semantics.textOnInverse,
        flexShrink: 1,
        fontSize: primitives.typographyFontSizeSm,
        fontWeight: primitives.typographyFontWeightRegular,
        lineHeight: primitives.typographyLineHeightNormal,
        paddingVertical: primitives.spacingSm,
      },
    });

    return {
      closeIconColor: semantics.textOnInverse,
      styles: {
        actionButton: [baseStyles.actionButton, notificationTheme.actionButton],
        actionsContainer: [baseStyles.actionsContainer, notificationTheme.actionsContainer],
        closeButton: [baseStyles.closeButton, notificationTheme.closeButton],
        closeButtonPressed: [
          baseStyles.closeButton,
          baseStyles.closeButtonPressed,
          notificationTheme.closeButton,
        ],
        container: [baseStyles.container, notificationTheme.container],
        contentContainer: [baseStyles.contentContainer, notificationTheme.contentContainer],
        message: [baseStyles.message, notificationTheme.message],
      },
    };
  }, [hasResolvedIcon, notificationShadow, notificationTheme, semantics]);
};
