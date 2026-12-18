import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { getMessageCollections, type MessageCollection } from 'stream-chat';
import { useMessageContext, useTheme } from 'stream-chat-react-native';

import { collectionRefLabel } from './catalog';

const subtitle = (collection: MessageCollection['collection']) => {
  const custom = collection?.custom;
  if (!custom) return undefined;
  if (collection?.name === 'movies') {
    return [custom.year, custom.genre, custom.rating ? `★ ${custom.rating}` : undefined]
      .filter(Boolean)
      .join(' · ');
  }
  return [custom.cuisine, custom.city, custom.price].filter(Boolean).join(' · ');
};

const CollectionCard = ({ item }: { item: MessageCollection }) => {
  const styles = useStyles();
  const { collection, ref, state } = item;

  if (state !== 'resolved') {
    const text =
      state === 'pending'
        ? 'Loading…'
        : state === 'not-found'
          ? 'No longer available'
          : 'Could not load';
    return (
      <View style={[styles.card, styles.placeholder]} testID={`collection-card-${ref}`}>
        <Text style={styles.title}>{collectionRefLabel(ref)}</Text>
        <Text style={styles.subtitle} testID={`collection-card-state-${ref}`}>
          {text}
        </Text>
      </View>
    );
  }

  const image = collection?.custom?.image;
  return (
    <View style={styles.card} testID={`collection-card-${ref}`}>
      {image ? <Image source={{ uri: image }} style={styles.image} /> : null}
      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.title}>
          {collection?.custom?.title ?? collectionRefLabel(ref)}
        </Text>
        <Text numberOfLines={1} style={styles.subtitle}>
          {subtitle(collection)}
        </Text>
      </View>
    </View>
  );
};

/** Renders the collections a message references as cards under its content. */
export const MessageCollectionCards = () => {
  const { message } = useMessageContext();
  const styles = useStyles();
  const items = useMemo(() => getMessageCollections(message), [message]);

  if (!items.length) return null;

  return (
    <View style={styles.list}>
      {items.map((item) => (
        <CollectionCard item={item} key={item.ref} />
      ))}
    </View>
  );
};

const useStyles = () => {
  const {
    theme: { semantics },
  } = useTheme();
  return useMemo(
    () =>
      StyleSheet.create({
        body: { flex: 1, justifyContent: 'center', paddingHorizontal: 8 },
        card: {
          backgroundColor: semantics.backgroundCoreElevation1,
          borderRadius: 12,
          flexDirection: 'row',
          marginTop: 6,
          minHeight: 56,
          overflow: 'hidden',
        },
        image: { height: 56, width: 56 },
        list: { paddingBottom: 6, paddingHorizontal: 6, width: 240 },
        placeholder: { flexDirection: 'column', justifyContent: 'center', paddingHorizontal: 8 },
        subtitle: { color: semantics.textSecondary, fontSize: 12 },
        title: { color: semantics.textPrimary, fontSize: 14, fontWeight: '600' },
      }),
    [semantics],
  );
};
