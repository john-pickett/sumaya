import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBreathingAnimation } from '../hooks/useBreathingAnimation';
import PrimaryButton from '../components/PrimaryButton';
import { BackButton } from '../components/ScreenHeader';
import Sun from '../components/Sun';
import BreathingShape from '../components/BreathingShape';
import PostExerciseMoodDialog from '../components/PostExerciseMoodDialog';
import ReviewPromptModal from '../components/ReviewPromptModal';
import { useSessionStore } from '../store/sessionStore';
import { useReviewPrompt } from '../hooks/useReviewPrompt';
import type { Exercise, MoodValue } from '../types/breathing';
import { track } from '../lib/analytics';
import { colors, fonts } from '../theme';

const SHAPE_SIZE = 260;

type Props = {
  exercise: Exercise;
  onBack: () => void;
};

export default function BreathingExerciseScreen({ exercise, onBack }: Props) {
  const { scale, status, countdownLabel, currentPhaseLabel, secondsRemaining, cyclesRemaining } =
    useBreathingAnimation(exercise);

  const logSession = useSessionStore((s) => s.logSession);
  const [dialogVisible, setDialogVisible] = useState(false);
  const reviewPrompt = useReviewPrompt();


  const cycleWord = cyclesRemaining === 1 ? 'cycle' : 'cycles';

  useEffect(() => {
    track('breathing_started', { exercise: exercise.id });
  }, [exercise.id]);

  useEffect(() => {
    if (status === 'done') {
      setDialogVisible(true);
      track('breathing_finished', { exercise: exercise.id });
    }
  }, [status]);

  function handleMoodSelect(mood: MoodValue) {
    logSession({
      completedAt: new Date().toISOString(),
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      exerciseEmotion: exercise.emotion,
      postExerciseMood: mood,
    });
    setDialogVisible(false);
    reviewPrompt.maybeTrigger(mood);
  }

  function handleSkip() {
    logSession({
      completedAt: new Date().toISOString(),
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      exerciseEmotion: exercise.emotion,
      postExerciseMood: null,
    });
    setDialogVisible(false);
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: exercise.band }]} edges={['top']}>
      <View style={styles.back}>
        <BackButton onPress={onBack} />
      </View>

      {status === 'done' ? (
        <View style={styles.body}>
          <Sun size={170} />
          <Text style={styles.doneHeading}>Well done</Text>
          <Text style={styles.doneSubtext}>
            You completed {exercise.length} {exercise.length === 1 ? 'cycle' : 'cycles'} of{' '}
            {exercise.name}.
          </Text>
          <PrimaryButton label="Finish" onPress={onBack} />
        </View>
      ) : (
        <View style={styles.body}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>

          <View style={styles.shapeContainer}>
            <BreathingShape scale={scale} exercise={exercise} size={SHAPE_SIZE} />
            <View style={styles.countdownOverlay}>
                <Text style={styles.countdownNumber}>
                  {status === 'countdown' ? countdownLabel : secondsRemaining}
                </Text>
            </View>
          </View>

          {status === 'running' ? (
            <>
              <Text style={styles.phaseLabel}>{currentPhaseLabel}</Text>
              <Text style={styles.cyclesRemaining}>
                {cyclesRemaining} {cycleWord} remaining
              </Text>
            </>
          ) : (
            <Text style={styles.startingText}>Get ready…</Text>
          )}
        </View>
      )}

      <PostExerciseMoodDialog
        visible={dialogVisible}
        onSelect={handleMoodSelect}
        onSkip={handleSkip}
      />
      <ReviewPromptModal
        visible={reviewPrompt.visible}
        onYes={reviewPrompt.onYes}
        onNo={reviewPrompt.onNo}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  back: {
    paddingHorizontal: 20,
    paddingTop: 14,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 32,
  },
  exerciseName: {
    fontFamily: fonts.title,
    fontSize: 24,
    color: colors.white,
    marginBottom: 24,
  },
  shapeContainer: {
    width: SHAPE_SIZE,
    height: SHAPE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  countdownOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownNumber: {
    fontFamily: fonts.title,
    fontSize: 48,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  phaseLabel: {
    fontFamily: fonts.title,
    fontSize: 34,
    color: colors.white,
    marginBottom: 8,
  },
  cyclesRemaining: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.white,
  },
  startingText: {
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.white,
  },
  // done screen
  doneHeading: {
    fontFamily: fonts.title,
    marginTop: 12,
    fontSize: 36,
    color: colors.white,
    marginBottom: 12,
  },
  doneSubtext: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.white,
    textAlign: 'center',
    marginHorizontal: 40,
    lineHeight: 24,
    marginBottom: 40,
  },
});
