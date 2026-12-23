import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import PrimaryButton from './PrimaryButton';
import { colors, fonts } from '../theme';
import type { NotificationTime } from '../store/settingsStore';

type Props = {
  visible: boolean;
  onSet: (time: NotificationTime) => void;
  onSkip: () => void;
};

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const MINUTES: Array<0 | 15 | 30 | 45> = [0, 15, 30, 45];

type OpenPicker = 'hour' | 'minute' | null;

function minuteLabel(m: number) {
  return `:${String(m).padStart(2, '0')}`;
}

function to24Hour(hour: number, isPM: boolean): number {
  if (isPM && hour !== 12) return hour + 12;
  if (!isPM && hour === 12) return 0;
  return hour;
}

async function scheduleDailyReminder(hour: number, minute: number) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Time to meditate 🧘',
      body: 'A few minutes of calm is waiting for you.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

type DropdownProps = {
  label: string;
  displayValue: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
};

function Dropdown({ label, displayValue, open, onToggle, children }: DropdownProps) {
  const [headerHeight, setHeaderHeight] = useState(0);

  return (
    <View style={[dropdownStyles.container, open && dropdownStyles.containerOpen]}>
      <View onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}>
        <Text style={dropdownStyles.label}>{label}</Text>
        <Pressable
          style={({ pressed }) => [
            dropdownStyles.trigger,
            open && dropdownStyles.triggerOpen,
            pressed && dropdownStyles.triggerPressed,
          ]}
          onPress={onToggle}
        >
          <Text style={[dropdownStyles.triggerText, open && dropdownStyles.triggerTextOpen]}>
            {displayValue}
          </Text>
          <Text style={[dropdownStyles.chevron, open && dropdownStyles.chevronOpen]}>
            {open ? '▲' : '▼'}
          </Text>
        </Pressable>
      </View>

      {open && (
        <View style={[dropdownStyles.listWrapper, { top: headerHeight }]}>
          <ScrollView style={dropdownStyles.list} nestedScrollEnabled bounces={false}>
            {children}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

type OptionProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function DropdownOption({ label, selected, onPress }: OptionProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        dropdownStyles.option,
        selected && dropdownStyles.optionSelected,
        pressed && dropdownStyles.optionPressed,
      ]}
      onPress={onPress}
    >
      <Text style={[dropdownStyles.optionText, selected && dropdownStyles.optionTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function NotificationTimePickerModal({ visible, onSet, onSkip }: Props) {
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState<0 | 15 | 30 | 45>(0);
  const [isPM, setIsPM] = useState(false);
  const [openPicker, setOpenPicker] = useState<OpenPicker>(null);


  function togglePicker(picker: 'hour' | 'minute') {
    setOpenPicker((prev) => (prev === picker ? null : picker));
  }

  async function handleSet() {
    const hour24 = to24Hour(hour, isPM);
    await scheduleDailyReminder(hour24, minute);
    setOpenPicker(null);
    onSet({ hour, minute, isPM });
  }

  function handleSkip() {
    setOpenPicker(null);
    onSkip();
  }

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>When should we remind you?</Text>

          {/* zIndex here ensures the floating lists render above ampmRow and buttons */}
          <View style={styles.pickersRow}>
            <Dropdown
              label="Hour"
              displayValue={String(hour)}
              open={openPicker === 'hour'}
              onToggle={() => togglePicker('hour')}
            >
              {HOURS.map((h) => (
                <DropdownOption
                  key={h}
                  label={String(h)}
                  selected={h === hour}
                  onPress={() => { setHour(h); setOpenPicker(null); }}
                />
              ))}
            </Dropdown>

            <Dropdown
              label="Minute"
              displayValue={minuteLabel(minute)}
              open={openPicker === 'minute'}
              onToggle={() => togglePicker('minute')}
            >
              {MINUTES.map((m) => (
                <DropdownOption
                  key={m}
                  label={minuteLabel(m)}
                  selected={m === minute}
                  onPress={() => { setMinute(m); setOpenPicker(null); }}
                />
              ))}
            </Dropdown>
          </View>

          <View style={styles.ampmRow}>
            <Pressable
              style={[styles.ampmPill, !isPM && styles.ampmPillActive]}
              onPress={() => setIsPM(false)}
            >
              <Text style={[styles.ampmText, !isPM && styles.ampmTextActive]}>AM</Text>
            </Pressable>
            <Pressable
              style={[styles.ampmPill, isPM && styles.ampmPillActive]}
              onPress={() => setIsPM(true)}
            >
              <Text style={[styles.ampmText, isPM && styles.ampmTextActive]}>PM</Text>
            </Pressable>
          </View>

          <PrimaryButton label="Set reminder" onPress={handleSet} style={styles.button} />
          <Pressable onPress={handleSkip} hitSlop={12}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const dropdownStyles = StyleSheet.create({
  container: {
    flex: 1,
    zIndex: 1,
  },
  containerOpen: {
    zIndex: 20,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.inkSoft,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.mist,
    backgroundColor: colors.lavender,
  },
  triggerOpen: {
    borderColor: colors.violet,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  triggerPressed: {
    opacity: 0.75,
  },
  triggerText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.ink,
  },
  triggerTextOpen: {
    color: colors.violet,
  },
  chevron: {
    fontFamily: fonts.body,
    fontSize: 10,
    color: colors.inkSoft,
  },
  chevronOpen: {
    color: colors.violet,
  },
  listWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 20,
    elevation: 20,
    shadowColor: colors.night,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  list: {
    maxHeight: 180,
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: colors.violet,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: colors.card,
  },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  optionSelected: {
    backgroundColor: colors.violet + '18',
  },
  optionPressed: {
    backgroundColor: colors.violet + '10',
  },
  optionText: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  },
  optionTextSelected: {
    fontFamily: fonts.bold,
    color: colors.violet,
  },
});

const styles = StyleSheet.create({
  button: {
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 28,
    paddingVertical: 28,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
    shadowColor: colors.night,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 20,
    color: colors.ink,
    textAlign: 'center',
    marginBottom: 24,
  },
  pickersRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 20,
    zIndex: 10,
  },
  ampmRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
    zIndex: 1,
  },
  ampmPill: {
    paddingHorizontal: 28,
    paddingVertical: 9,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.mist,
    backgroundColor: colors.lavender,
  },
  ampmPillActive: {
    backgroundColor: colors.violet,
    borderColor: colors.violet,
  },
  ampmText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.inkSoft,
  },
  ampmTextActive: {
    color: colors.white,
  },
  skipText: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.inkSoft,
  },
});
