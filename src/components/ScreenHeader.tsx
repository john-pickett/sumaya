import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Sky, { Sparkle } from './Sky';
import { colors, fonts } from '../theme';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
};

export default function ScreenHeader({ title, subtitle, onBack }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top + 14 }]}>
      {/* The key redraws the sky, which keeps its old size when a header changes height. */}
      <Sky key={title} ground={colors.lavender} hillHeight={56} />
      <Sparkle size={16} style={{ right: 20, top: top + 10 }} />
      <Sparkle size={9} style={{ right: 38, top: top + 36 }} />
      {onBack && <BackButton onPress={onBack} />}
      <Text style={styles.title} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button" style={styles.back}>
      <Text style={styles.backText}>‹ Back</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 58,
    overflow: 'hidden',
  },
  title: {
    fontFamily: fonts.title,
    fontSize: 32,
    color: colors.white,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.white,
    marginTop: 2,
  },
  back: {
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  backText: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.sun,
  },
});
