import { useMemo } from 'react';
import type { ScrollViewProps } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

import { ScrollView } from 'react-native-gesture-handler';

import { PollResultsItem } from './PollResultItem';

import type { PollContextValue } from '../../../../contexts';
import { PollContextProvider, useTheme, useTranslationContext } from '../../../../contexts';
import { useComponentsContext } from '../../../../contexts/componentsContext/ComponentsContext';
import { primitives } from '../../../../theme';
import { usePollState } from '../../hooks/usePollState';
import { usePollTextTranslation } from '../../hooks/usePollTextTranslation';

export type PollResultsProps = PollContextValue & {
  additionalScrollViewProps?: Partial<ScrollViewProps>;
};

export const PollResultsContent = ({
  additionalScrollViewProps,
}: Pick<PollResultsProps, 'additionalScrollViewProps'>) => {
  const { name, nameI18n, options, voteCountsByOption } = usePollState();
  const translate = usePollTextTranslation();

  const sortedOptions = useMemo(
    () =>
      [...options].sort(
        (a, b) => (voteCountsByOption[b.id] ?? 0) - (voteCountsByOption[a.id] ?? 0),
      ),
    [voteCountsByOption, options],
  );

  const { t } = useTranslationContext();

  const {
    theme: {
      poll: {
        results: { container, scrollView, title, titleMeta },
      },
    },
  } = useTheme();
  const styles = useStyles();

  return (
    <ScrollView
      contentContainerStyle={styles.contentContainer}
      style={[styles.scrollView, scrollView]}
      {...additionalScrollViewProps}
    >
      <View style={[styles.container, container]}>
        <Text style={[styles.titleMeta, titleMeta]}>{t('poll.question.label', 'Question')}</Text>
        <Text style={[styles.title, title]}>{translate(name, nameI18n)}</Text>
      </View>
      <View style={styles.resultsContainer}>
        {sortedOptions.map((option, index) => (
          <PollResultsItem key={`results_${option.id}`} option={option} index={index} />
        ))}
      </View>
    </ScrollView>
  );
};

export const PollResults = ({ additionalScrollViewProps, message, poll }: PollResultsProps) => {
  const { PollResultsContent: PollResultsContentComponent } = useComponentsContext();
  return (
    <PollContextProvider value={{ message, poll }}>
      <PollResultsContentComponent additionalScrollViewProps={additionalScrollViewProps} />
    </PollContextProvider>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(() => {
    return StyleSheet.create({
      contentContainer: {
        padding: primitives.spacingMd,
      },
      container: {
        borderRadius: primitives.radiusLg,
        padding: primitives.spacingMd,
        backgroundColor: semantics.backgroundCoreSurfaceCard,
      },
      scrollView: {
        flex: 1,
        backgroundColor: semantics.backgroundCoreElevation1,
      },
      resultsContainer: {
        paddingVertical: primitives.spacing2xl,
      },
      title: {
        fontSize: primitives.typographyFontSizeLg,
        lineHeight: primitives.typographyLineHeightRelaxed,
        fontWeight: primitives.typographyFontWeightSemiBold,
        color: semantics.textPrimary,
        paddingTop: primitives.spacingXs,
        textAlign: 'left',
      },
      titleMeta: {
        fontSize: primitives.typographyFontSizeSm,
        color: semantics.textTertiary,
        lineHeight: primitives.typographyLineHeightNormal,
        fontWeight: primitives.typographyFontWeightMedium,
        textAlign: 'left',
      },
    });
  }, [semantics]);
};
