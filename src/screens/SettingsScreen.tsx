import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettingsStore } from '../store/settingsStore';
import type { NotificationTime } from '../store/settingsStore';
import { useChimePlayer, CHIME_OPTIONS } from '../hooks/useChimePlayer';
import { useFanfarePlayer, FANFARE_OPTIONS } from '../hooks/useFanfarePlayer';
import { requestNotificationPermission } from '../hooks/usePushNotifications';
import ScreenHeader from '../components/ScreenHeader';
import NotificationReminderModal from '../components/NotificationReminderModal';
import NotificationTimePickerModal from '../components/NotificationTimePickerModal';
import type { ChimeId, FanfareId } from '../types/breathing';
import { colors, fonts } from '../theme';

type SubScreen = 'main' | 'chime' | 'fanfare';

// ─── Shared option list renderer ─────────────────────────────────────────────

type OptionItem = { id: string; name: string; description: string };

function OptionList<T extends string>({
  options,
  selectedId,
  onSelect,
  onPreview,
}: {
  options: OptionItem[];
  selectedId: T;
  onSelect: (id: T) => void;
  onPreview: (id: T) => void;
}) {
  return (
    <View style={styles.card}>
      {options.map((option, index) => {
        const isSelected = option.id === selectedId;
        const isLast = index === options.length - 1;
        return (
          <View key={option.id}>
            <Pressable
              style={[styles.optionRow, isSelected && styles.optionRowSelected]}
              onPress={() => onSelect(option.id as T)}
            >
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <View style={styles.radioDot} />}
              </View>
              <View style={styles.optionText}>
                <Text style={[styles.optionName, isSelected && styles.optionNameSelected]}>
                  {option.name}
                </Text>
                <Text style={styles.optionDesc}>{option.description}</Text>
              </View>
              <Pressable
                style={styles.playButton}
                onPress={() => onPreview(option.id as T)}
                hitSlop={8}
              >
                <Text style={[styles.playIcon, isSelected && styles.playIconSelected]}>{'\u25B6\uFE0E'}</Text>
              </Pressable>
            </Pressable>
            {!isLast && <View style={styles.divider} />}
          </View>
        );
      })}
    </View>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const [subScreen, setSubScreen] = useState<SubScreen>('main');
  const [notifReminderVisible, setNotifReminderVisible] = useState(false);
  const [notifTimePickerVisible, setNotifTimePickerVisible] = useState(false);


  const selectedChimeId = useSettingsStore((s) => s.selectedChimeId);
  const setChimeId = useSettingsStore((s) => s.setChimeId);
  const selectedFanfareId = useSettingsStore((s) => s.selectedFanfareId);
  const setFanfareId = useSettingsStore((s) => s.setFanfareId);

  const { preview: previewChime } = useChimePlayer();
  const { preview: previewFanfare } = useFanfarePlayer();

  const setNotificationTime = useSettingsStore((s) => s.setNotificationTime);

  const selectedChimeName = CHIME_OPTIONS.find((o) => o.id === selectedChimeId)?.name ?? '';
  const selectedFanfareName = FANFARE_OPTIONS.find((o) => o.id === selectedFanfareId)?.name ?? '';

  async function handleDevReminderYes() {
    setNotifReminderVisible(false);
    const result = await requestNotificationPermission();
    if (result === 'granted') setNotifTimePickerVisible(true);
  }

  function handleDevTimePicked(time: NotificationTime) {
    setNotificationTime(time);
    setNotifTimePickerVisible(false);
  }

  // ── Chime sub-screen ───────────────────────────────────────────────────────

  if (subScreen === 'chime') {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
          <ScreenHeader title="Chime" onBack={() => setSubScreen('main')} />
          <Text style={styles.sectionLabel}>Select a chime sound</Text>
          <OptionList
            options={CHIME_OPTIONS}
            selectedId={selectedChimeId}
            onSelect={(id) => setChimeId(id as ChimeId)}
            onPreview={(id) => previewChime(id as ChimeId)}
          />
        </ScrollView>
      </View>
    );
  }

  // ── Fanfare sub-screen ─────────────────────────────────────────────────────

  if (subScreen === 'fanfare') {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
          <ScreenHeader title="Fanfare" onBack={() => setSubScreen('main')} />
          <Text style={styles.sectionLabel}>Select a fanfare sound</Text>
          <OptionList
            options={FANFARE_OPTIONS}
            selectedId={selectedFanfareId}
            onSelect={(id) => setFanfareId(id as FanfareId)}
            onPreview={(id) => previewFanfare(id as FanfareId)}
          />
        </ScrollView>
      </View>
    );
  }

  // ── Main screen ────────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <ScreenHeader title="Settings" />

        <Text style={styles.sectionLabel}>Sound</Text>

        <View style={styles.card}>
          {/* Chime row */}
          <Pressable style={styles.prefRow} onPress={() => setSubScreen('chime')}>
            <Text style={styles.prefLabel}>Chime</Text>
            <View style={styles.prefRight}>
              <Text style={styles.prefValue}>{selectedChimeName}</Text>
              <Text style={styles.chevron}>›</Text>
            </View>
          </Pressable>

          <View style={styles.divider} />

          {/* Fanfare row */}
          <Pressable style={styles.prefRow} onPress={() => setSubScreen('fanfare')}>
            <Text style={styles.prefLabel}>Fanfare</Text>
            <View style={styles.prefRight}>
              <Text style={styles.prefValue}>{selectedFanfareName}</Text>
              <Text style={styles.chevron}>›</Text>
            </View>
          </Pressable>
        </View>

        {__DEV__ && (
          <>
            <Text style={styles.sectionLabel}>Developer</Text>
            <View style={styles.card}>
              <Pressable style={styles.prefRow} onPress={() => setNotifReminderVisible(true)}>
                <Text style={styles.prefLabel}>Notification prompt flow</Text>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      {__DEV__ && (
        <>
          <NotificationReminderModal
            visible={notifReminderVisible}
            onYes={handleDevReminderYes}
            onNo={() => setNotifReminderVisible(false)}
          />
          <NotificationTimePickerModal
            visible={notifTimePickerVisible}
            onSet={handleDevTimePicked}
            onSkip={() => setNotifTimePickerVisible(false)}
          />
        </>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lavender,
  },
  scroll: {
    paddingBottom: 48,
  },
  // Section label
  sectionLabel: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.inkSoft,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 8,
  },
  // Shared card
  card: {
    marginBottom: 20,
    marginHorizontal: 16,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.mist,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: colors.mist,
    marginLeft: 52,
  },
  // Main screen preference rows
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  prefLabel: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  prefRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  prefValue: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.inkSoft,
  },
  chevron: {
    fontFamily: fonts.body,
    fontSize: 20,
    color: colors.inkSoft,
    lineHeight: 22,
  },
  // Option list rows (sub-screens)
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  optionRowSelected: {
    backgroundColor: colors.lavender,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.mist,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  radioSelected: {
    borderColor: colors.violet,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.violet,
  },
  optionText: {
    flex: 1,
  },
  optionName: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
    marginBottom: 2,
  },
  optionNameSelected: {
    fontFamily: fonts.bold,
    color: colors.violet,
  },
  optionDesc: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
  },
  playButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  playIcon: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.inkSoft,
  },
  playIconSelected: {
    color: colors.violet,
  },
});
