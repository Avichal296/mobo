import React from 'react';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';

import type { ProcessedMarker } from '../types/marker';

interface ProcessedGridProps {
  items: ProcessedMarker[];
}

export function ProcessedGrid({ items }: ProcessedGridProps): React.JSX.Element {
  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      numColumns={2}
      contentContainerStyle={styles.content}
      columnWrapperStyle={styles.row}
      renderItem={({ item, index }) => (
        <View style={styles.card}>
          <Image source={{ uri: item.processedUri }} style={styles.image} />
          <Text style={styles.label}>#{index + 1}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 48,
  },
  row: {
    gap: 8,
  },
  card: {
    width: '49%',
    marginBottom: 8,
    backgroundColor: '#1a1f2f',
    borderRadius: 10,
    padding: 8,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 6,
  },
  label: {
    marginTop: 6,
    color: '#b8bfd4',
    fontSize: 12,
    textAlign: 'center',
  },
});
