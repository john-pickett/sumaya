import { ScrollView, StyleSheet, View } from 'react-native';
import data from '../data/breathing.json';
import ExerciseCard from '../components/ExerciseCard';
import ScreenHeader from '../components/ScreenHeader';
import type { Exercise } from '../types/breathing';
import { colors } from '../theme';

type Props = {
  onSelectExercise: (exercise: Exercise) => void;
};

export default function BreathingListScreen({ onSelectExercise }: Props) {
  const exercises = data.exercises as Exercise[];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} bounces={false}>
        <ScreenHeader title="How are you feeling?" subtitle="Choose what fits right now" />
        {exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            onPress={() => onSelectExercise(exercise)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lavender,
  },
  scroll: {
    paddingBottom: 16,
  },
});
