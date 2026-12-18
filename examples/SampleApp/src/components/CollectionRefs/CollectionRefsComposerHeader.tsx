import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { MessageComposerState } from 'stream-chat';
import {
  MessageInputHeaderView,
  useMessageComposer,
  useStateStore,
  useTheme,
} from 'stream-chat-react-native';

import { COLLECTION_CATALOG, collectionRefLabel } from './catalog';

const selector = ({ collectionRefs }: MessageComposerState) => ({ collectionRefs });

/**
 * The default composer header, followed by the collection references of the message being composed
 * and a picker to add more.
 */
export const CollectionRefsComposerHeader = () => {
  const messageComposer = useMessageComposer();
  const { collectionRefs } = useStateStore(messageComposer.state, selector);
  const [pickerVisible, setPickerVisible] = useState(false);
  const styles = useStyles();

  return (
    <>
      <MessageInputHeaderView />
      <ScrollView
        contentContainerStyle={styles.row}
        horizontal
        keyboardShouldPersistTaps='always'
        showsHorizontalScrollIndicator={false}
      >
        {collectionRefs.map((ref) => (
          <Pressable
            accessibilityLabel={`Remove ${collectionRefLabel(ref)}`}
            key={ref}
            onPress={() => messageComposer.removeCollectionRef(ref)}
            style={[styles.chip, styles.selectedChip]}
            testID={`composer-collection-ref-${ref}`}
          >
            <Text style={styles.selectedChipText}>{collectionRefLabel(ref)} ✕</Text>
          </Pressable>
        ))}
        <Pressable
          accessibilityLabel='Add a movie or restaurant'
          onPress={() => setPickerVisible(true)}
          style={styles.chip}
          testID='composer-collection-ref-add'
        >
          <Text style={styles.chipText}>＋ Movie / Restaurant</Text>
        </Pressable>
      </ScrollView>
      <Modal
        animationType='slide'
        onRequestClose={() => setPickerVisible(false)}
        transparent
        visible={pickerVisible}
      >
        <Pressable style={styles.backdrop} onPress={() => setPickerVisible(false)}>
          <Pressable style={styles.sheet} testID='collection-ref-picker'>
            {COLLECTION_CATALOG.map(({ entries, section }) => (
              <View key={section}>
                <Text style={styles.section}>{section}</Text>
                <View style={styles.grid}>
                  {entries.map(({ label, ref }) => {
                    const selected = collectionRefs.includes(ref);
                    return (
                      <Pressable
                        accessibilityLabel={label}
                        key={ref}
                        onPress={() =>
                          selected
                            ? messageComposer.removeCollectionRef(ref)
                            : messageComposer.addCollectionRef(ref)
                        }
                        style={[styles.chip, selected ? styles.selectedChip : null]}
                        testID={`collection-ref-option-${ref}`}
                      >
                        <Text style={selected ? styles.selectedChipText : styles.chipText}>
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
            <Pressable
              onPress={() => setPickerVisible(false)}
              style={styles.done}
              testID='collection-ref-picker-done'
            >
              <Text style={styles.selectedChipText}>Done</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        backdrop: {
          backgroundColor: semantics.backgroundCoreScrim,
          flex: 1,
          justifyContent: 'flex-end',
        },
        chip: {
          borderColor: semantics.borderCoreDefault,
          borderRadius: 16,
          borderWidth: 1,
          marginBottom: 6,
          marginRight: 6,
          paddingHorizontal: 10,
          paddingVertical: 4,
        },
        chipText: { color: semantics.textPrimary, fontSize: 13 },
        done: {
          alignItems: 'center',
          backgroundColor: semantics.accentPrimary,
          borderRadius: 20,
          marginTop: 12,
          paddingVertical: 10,
        },
        grid: { flexDirection: 'row', flexWrap: 'wrap' },
        row: { alignItems: 'center', paddingHorizontal: 8, paddingTop: 6 },
        section: {
          color: semantics.textSecondary,
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 6,
          marginTop: 10,
        },
        selectedChip: {
          backgroundColor: semantics.accentPrimary,
          borderColor: semantics.accentPrimary,
        },
        selectedChipText: { color: semantics.textOnAccent, fontSize: 13, fontWeight: '600' },
        sheet: {
          backgroundColor: semantics.backgroundCoreElevation1,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          padding: 16,
          paddingBottom: 40,
        },
      }),
    [semantics],
  );
};
