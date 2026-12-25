import type React from 'react';
import { useCallback, useEffect, useRef } from 'react';
import { Pressable, type PressableStateCallbackType, StyleSheet, Text, View } from 'react-native';

import { formatScheduledDate, formatScheduledTime } from './utils/scheduledTimeLabels';
import type { ScheduleTimeBounds } from './utils/scheduleTime';

import { useComponentsContext } from '../../contexts/componentsContext/ComponentsContext';
import { useTheme } from '../../contexts/themeContext/ThemeContext';
import { useTranslationContext } from '../../contexts/translationContext/TranslationContext';
import { useStableCallback } from '../../hooks/useStableCallback';
import type { IconProps } from '../../icons/utils/base';
import { NativeHandlers, type PickDateTimeOptions } from '../../native';
import { components, primitives } from '../../theme';

export type ScheduleTimePickerProps = {
  /** The earliest and latest time the channel accepts. */
  bounds: ScheduleTimeBounds;
  /** Called with the picked time. */
  onChange: (scheduledAt: Date) => void;
  /** The picked time. */
  value: Date;
};

type ScheduleTimeRowProps = {
  disabled: boolean;
  Icon: React.ComponentType<IconProps>;
  label: string;
  onPress: () => void;
  testID: string;
  value: string;
};

/** A `Date` or `Time` row, with the label on the left and the selected value on the right. */
const ScheduleTimeRow = ({
  disabled,
  Icon,
  label,
  onPress,
  testID,
  value,
}: ScheduleTimeRowProps) => {
  const {
    theme: {
      scheduledMessages: { timeSheet },
      semantics,
    },
  } = useTheme();

  const style = useCallback(
    ({ pressed }: PressableStateCallbackType) => [
      styles.row,
      pressed ? { backgroundColor: semantics.backgroundUtilityPressed } : null,
      timeSheet.row,
    ],
    [semantics.backgroundUtilityPressed, timeSheet.row],
  );

  return (
    <Pressable
      accessibilityLabel={`${label}, ${value}`}
      accessibilityRole='button'
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={style}
      testID={testID}
    >
      <Icon
        height={components.iconSizeMd}
        stroke={semantics.textSecondary}
        width={components.iconSizeMd}
      />
      <Text
        numberOfLines={1}
        style={[styles.rowLabel, { color: semantics.textPrimary }, timeSheet.rowLabel]}
      >
        {label}
      </Text>
      <Text
        numberOfLines={1}
        style={[styles.rowValue, { color: semantics.textTertiary }, timeSheet.rowValue]}
      >
        {value}
      </Text>
    </Pressable>
  );
};

/**
 * The `Date` and `Time` rows of the schedule time sheet, which open the pickers of
 * `NativeHandlers.pickDateTime`. Without a picker registered, the rows are disabled.
 */
export const ScheduleTimePicker = ({ bounds, onChange, value }: ScheduleTimePickerProps) => {
  const { icons } = useComponentsContext();
  const { t, tDateTimeParser } = useTranslationContext();
  const {
    theme: {
      scheduledMessages: { timeSheet },
    },
  } = useTheme();

  const pickDateTime = NativeHandlers.pickDateTime;
  const isPickingRef = useRef(false);
  // Aborted on unmount, so a picker that is still open closes together with the sheet.
  const pickerAbortRef = useRef<AbortController>(undefined);
  useEffect(() => {
    const controller = new AbortController();
    pickerAbortRef.current = controller;
    return () => controller.abort();
  }, []);

  const pick = (mode: PickDateTimeOptions['mode'], initial: Date) =>
    pickDateTime
      ? pickDateTime({
          cancelLabel: t('common.cancel.label', 'Cancel'),
          confirmLabel: t('scheduledMessages.pickerConfirm.label', 'Confirm'),
          maximumDate: bounds.latest,
          minimumDate: bounds.earliest,
          mode,
          signal: pickerAbortRef.current?.signal,
          value: initial,
        }).catch(() => null)
      : Promise.resolve(null);

  // Presses are ignored while a picker is open or being opened.
  const runPicker = async (picker: () => Promise<void>) => {
    if (isPickingRef.current) return;
    isPickingRef.current = true;
    try {
      await picker();
    } finally {
      isPickingRef.current = false;
    }
  };

  // Confirming a date opens the time picker next, as the design specifies for both platforms.
  const pickDate = useStableCallback(() =>
    runPicker(async () => {
      const date = await pick('date', value);
      if (!date) return;
      onChange(date);
      const time = await pick('time', date);
      if (time) onChange(time);
    }),
  );

  const pickTime = useStableCallback(() =>
    runPicker(async () => {
      const time = await pick('time', value);
      if (time) onChange(time);
    }),
  );

  return (
    <View style={[styles.rows, timeSheet.rows]}>
      <ScheduleTimeRow
        disabled={!pickDateTime}
        Icon={icons.Calendar}
        label={t('scheduledMessages.date.label', 'Date')}
        onPress={pickDate}
        testID='schedule-time-sheet-date'
        value={formatScheduledDate(value, { t, tDateTimeParser })}
      />
      <ScheduleTimeRow
        disabled={!pickDateTime}
        Icon={icons.Time}
        label={t('scheduledMessages.time.label', 'Time')}
        onPress={pickTime}
        testID='schedule-time-sheet-time'
        value={formatScheduledTime(value, { t, tDateTimeParser })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    borderRadius: primitives.radiusMd,
    flexDirection: 'row',
    gap: primitives.spacingSm,
    minHeight: 48,
    paddingHorizontal: primitives.spacingSm,
    paddingVertical: primitives.spacingXs,
  },
  rowLabel: {
    flex: 1,
    fontSize: primitives.typographyFontSizeMd,
    lineHeight: primitives.typographyLineHeightNormal,
  },
  // List items extend beyond the horizontal padding of the surrounding content.
  rows: {
    marginHorizontal: primitives.spacingXxs - primitives.spacingMd,
  },
  rowValue: {
    fontSize: primitives.typographyFontSizeSm,
    lineHeight: primitives.typographyLineHeightNormal,
    width: 120,
  },
});
