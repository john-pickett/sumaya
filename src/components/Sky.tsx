import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';

type Props = {
  ground: string;
  hillHeight: number;
};

const SPARKLE = 'M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z';

/** The website's dusk sky. The nearest hill takes the color of whatever sits below it. */
export default function Sky({ ground, hillHeight }: Props) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.noTouch]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.dusk} />
            <Stop offset="0.52" stopColor={colors.violet} />
            <Stop offset="0.8" stopColor="#9465A4" />
            <Stop offset="1" stopColor="#F0A98A" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg>
      <Svg style={styles.hills} width="100%" height={hillHeight} viewBox="0 0 1440 200" preserveAspectRatio="none">
        <Path fill="#7A5596" d="M0 110 C220 30 420 40 660 100 S1150 150 1440 50 V201 H0Z" />
        <Path fill="#533F88" d="M0 150 C260 90 520 170 800 130 S1240 90 1440 130 V201 H0Z" />
        <Path fill={ground} d="M0 185 C340 130 640 200 960 170 S1320 160 1440 180 V201 H0Z" />
      </Svg>
    </View>
  );
}

export function Sparkle({ size, style }: { size: number; style: object }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={[styles.sparkle, style]}>
      <Path fill={colors.sun} d={SPARKLE} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  noTouch: { pointerEvents: 'none' },
  hills: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sparkle: { position: 'absolute' },
});
