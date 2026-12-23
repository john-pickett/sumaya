import { useEffect, useMemo, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import * as Notifications from 'expo-notifications';
import { useMeditationTimer } from '../hooks/useMeditationTimer';
import { useReviewPrompt } from '../hooks/useReviewPrompt';
import { requestNotificationPermission } from '../hooks/usePushNotifications';
import PrimaryButton from '../components/PrimaryButton';
import Sky from '../components/Sky';
import Sun from '../components/Sun';
import PostExerciseMoodDialog from '../components/PostExerciseMoodDialog';
import HowToMeditateModal from '../components/HowToMeditateModal';
import NotificationReminderModal from '../components/NotificationReminderModal';
import NotificationTimePickerModal from '../components/NotificationTimePickerModal';
import ReviewPromptModal from '../components/ReviewPromptModal';
import { useSessionStore } from '../store/sessionStore';
import { useSettingsStore } from '../store/settingsStore';
import type { NotificationTime } from '../store/settingsStore';
import type { MoodValue } from '../types/breathing';
import { calculateStreaks } from '../utils/streaks';
import { track } from '../lib/analytics';
import { colors, fonts } from '../theme';

const DURATION_OPTIONS = [2, 5, 10, 15, 20, 30];

const ARC_RADIUS = 130;
const ARC_SIZE = 300;
const ARC_CENTER = ARC_SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;
const STROKE_WIDTH = 12;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function MeditateScreen() {
  const [selectedMinutes, setSelectedMinutes] = useState(10);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [infoVisible, setInfoVisible] = useState(false);
  const [notifReminderVisible, setNotifReminderVisible] = useState(false);
  const [notifTimePickerVisible, setNotifTimePickerVisible] = useState(false);
  const reviewPrompt = useReviewPrompt();
  const sunSize = Math.min(220, useWindowDimensions().height * 0.24);


  const { status, totalSeconds, secondsRemaining, progress, prepMessage, start, reset } = useMeditationTimer();
  const logMeditationSession = useSessionStore((s) => s.logMeditationSession);
  const meditationSessions = useSessionStore((s) => s.meditationSessions);
  const { currentStreak } = useMemo(() => calculateStreaks(meditationSessions), [meditationSessions]);

  const notificationPromptShown = useSettingsStore((s) => s.notificationPromptShown);
  const setNotificationPromptShown = useSettingsStore((s) => s.setNotificationPromptShown);
  const setNotificationTime = useSettingsStore((s) => s.setNotificationTime);

  useEffect(() => {
    if (status !== 'done') return;
    setDialogVisible(true);
    track('meditation_finished', { minutes: Math.round(totalSeconds / 60) });
  }, [status]);

  async function checkAndMaybePrompt(wasFirstSession: boolean) {
    if (!wasFirstSession || notificationPromptShown) return;
    const existing = await Notifications.getPermissionsAsync();
    setNotificationPromptShown(true);
    if (existing.status !== 'granted') {
      setNotifReminderVisible(true);
    }
  }

  function handleMoodSelect(mood: MoodValue) {
    const wasFirstSession = meditationSessions.length === 0;
    logMeditationSession({
      completedAt: new Date().toISOString(),
      durationMinutes: Math.round(totalSeconds / 60),
      postMood: mood,
    });
    setDialogVisible(false);
    if (reviewPrompt.maybeTrigger(mood)) return;
    checkAndMaybePrompt(wasFirstSession);
  }

  function handleSkip() {
    const wasFirstSession = meditationSessions.length === 0;
    logMeditationSession({
      completedAt: new Date().toISOString(),
      durationMinutes: Math.round(totalSeconds / 60),
      postMood: null,
    });
    setDialogVisible(false);
    checkAndMaybePrompt(wasFirstSession);
  }

  async function handleReminderYes() {
    setNotifReminderVisible(false);
    const result = await requestNotificationPermission();
    track('reminder_answered', { accepted: true, granted: result === 'granted' });
    if (result === 'granted') {
      setNotifTimePickerVisible(true);
    }
  }

  function handleReminderNo() {
    track('reminder_answered', { accepted: false });
    setNotifReminderVisible(false);
  }

  function handleTimePicked(time: NotificationTime) {
    setNotificationTime(time);
    setNotifTimePickerVisible(false);
  }

  function handleTimeSkipped() {
    setNotifTimePickerVisible(false);
  }

  const strokeDashoffset = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, CIRCUMFERENCE],
  });

  if (status === 'done') {
    const minutesDone = Math.round(totalSeconds / 60);
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
      <Sky ground={colors.dusk} hillHeight={150} />
        <View style={styles.body}>
          <Sun size={170} />
          <Text style={styles.doneHeading}>Good Job</Text>
          <Text style={styles.doneSubtext}>
            You meditated for {minutesDone} {minutesDone === 1 ? 'minute' : 'minutes'}.
          </Text>
          <PrimaryButton
            label="Done"
            onPress={() => { setDialogVisible(false); reset(); }}
          />
        </View>
        <PostExerciseMoodDialog
          visible={dialogVisible}
          onSelect={handleMoodSelect}
          onSkip={handleSkip}
        />
        <NotificationReminderModal
          visible={notifReminderVisible}
          onYes={handleReminderYes}
          onNo={handleReminderNo}
        />
        <NotificationTimePickerModal
          visible={notifTimePickerVisible}
          onSet={handleTimePicked}
          onSkip={handleTimeSkipped}
        />
        <ReviewPromptModal
          visible={reviewPrompt.visible}
          onYes={reviewPrompt.onYes}
          onNo={reviewPrompt.onNo}
        />
      </SafeAreaView>
    );
  }

  if (status === 'preparing' || status === 'running') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
      <Sky ground={colors.dusk} hillHeight={150} />
        <View style={styles.body}>
          <View style={styles.arcContainer}>
            <View style={styles.arcWrapper}>
              <Svg width={ARC_SIZE} height={ARC_SIZE}>
                <Circle
                  cx={ARC_CENTER}
                  cy={ARC_CENTER}
                  r={ARC_RADIUS}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth={STROKE_WIDTH}
                  fill="none"
                />
                <AnimatedCircle
                  cx={ARC_CENTER}
                  cy={ARC_CENTER}
                  r={ARC_RADIUS}
                  stroke={colors.sun}
                  strokeWidth={STROKE_WIDTH}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                />
              </Svg>
            </View>
            <Text style={styles.countdown}>{formatTime(secondsRemaining)}</Text>
          </View>
          {prepMessage !== null && (
            <Text style={styles.prepMessage}>{prepMessage}</Text>
          )}
        </View>
      </SafeAreaView>
    );
  }

  // idle
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Sky ground={colors.dusk} hillHeight={150} />
      <View style={styles.header}>
        <Text style={styles.screenTitle} accessibilityRole="header">Meditate</Text>
        <Pressable
          style={styles.infoButton}
          onPress={() => setInfoVisible(true)}
          hitSlop={12}
          accessibilityRole="button"
        >
          <Text style={styles.infoText}>How to</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.idleBody} showsVerticalScrollIndicator={false} bounces={false}>
        <Sun size={sunSize} />
        <View style={styles.streakBadge}>
          <Text style={styles.streakBadgeText}>
            {currentStreak > 0
              ? `🔥 ${currentStreak} day${currentStreak === 1 ? '' : 's'} in a row`
              : 'Start your streak today!'}
          </Text>
        </View>
        <Text style={styles.label}>How long?</Text>

        <View style={styles.durationRow}>
          {DURATION_OPTIONS.map((min) => {
            const active = min === selectedMinutes;
            return (
              <Pressable
                key={min}
                style={[styles.durationPill, active && styles.durationPillActive]}
                onPress={() => setSelectedMinutes(min)}
              >
                <Text style={[styles.durationText, active && styles.durationTextActive]}>
                  {min}m
                </Text>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          label="Start"
          onPress={() => {
            track('meditation_started', { minutes: selectedMinutes });
            start(selectedMinutes);
          }}
          />
      </ScrollView>
      <HowToMeditateModal visible={infoVisible} onClose={() => setInfoVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dusk,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 8,
  },
  screenTitle: {
    fontFamily: fonts.title,
    fontSize: 32,
    color: colors.white,
  },
  // idle
  idleBody: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 48,
  },
  infoButton: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  infoText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.white,
  },
  streakBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 28,
    backgroundColor: 'rgba(31,23,65,0.45)',
    marginTop: 4,
    marginBottom: 20,
  },
  streakBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.white,
  },
  label: {
    fontFamily: fonts.title,
    fontSize: 20,
    color: colors.white,
    marginBottom: 12,
  },
  durationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    maxWidth: 280,
    marginBottom: 28,
  },
  durationPill: {
    width: 84,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: 'rgba(31,23,65,0.45)',
  },
  durationText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.white,
  },
  durationPillActive: {
    backgroundColor: colors.white,
  },
  durationTextActive: {
    color: colors.dusk,
  },
  // running
  arcContainer: {
    width: ARC_SIZE,
    height: ARC_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arcWrapper: {
    position: 'absolute',
    transform: [{ rotate: '135deg' }, { scaleX: -1 }],
  },
  countdown: {
    fontFamily: fonts.title,
    fontSize: 60,
    color: colors.white,
    fontVariant: ['tabular-nums'],
  },
  prepMessage: {
    fontFamily: fonts.body,
    marginTop: 36,
    fontSize: 20,
    color: colors.white,
  },
  // done
  doneHeading: {
    fontFamily: fonts.title,
    fontSize: 32,
    color: colors.white,
    marginBottom: 12,
  },
  doneSubtext: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.white,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
});
