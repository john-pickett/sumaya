import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Exercise } from '../types/breathing';
import { colors, fonts } from '../theme';

type Props = {
  exercise: Exercise;
  onPress?: () => void;
};

export default function ExerciseCard({ exercise, onPress }: Props) {
  const { name, emotion, emoji, band, color, description } = exercise;

  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, { backgroundColor: band, opacity: pressed ? 0.85 : 1 }]}
      onPress={onPress}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <View style={styles.body}>
        <Text style={styles.emotion}>{emotion}</Text>
        <Text style={[styles.name, { color }]}>{name}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  emoji: {
    fontSize: 36,
  },
  body: {
    flex: 1,
  },
  emotion: {
    fontFamily: fonts.title,
    fontSize: 19,
    color: colors.white,
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: 14,
    marginTop: 1,
    marginBottom: 4,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: colors.white,
  },
});
