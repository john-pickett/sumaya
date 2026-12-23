import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, fonts } from '../theme';

type Props = {
  visible: boolean;
  onYes: () => void;
  onNo: () => void;
};

export default function NotificationReminderModal({ visible, onYes, onNo }: Props) {

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.emoji}>🔔</Text>
          <Text style={styles.title}>Want a reminder for tomorrow?</Text>
          <Text style={styles.subtitle}>We'll nudge you to keep your streak going.</Text>
          <PrimaryButton label="Yes, remind me" onPress={onYes} style={styles.button} />
          <Pressable onPress={onNo} hitSlop={12}>
            <Text style={styles.noText}>No thanks</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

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
    paddingVertical: 32,
    paddingHorizontal: 24,
    width: '100%',
    alignItems: 'center',
    shadowColor: colors.night,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  emoji: {
    fontFamily: fonts.body,
    fontSize: 44,
    marginBottom: 16,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 20,
    color: colors.ink,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  noText: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.inkSoft,
  },
});
