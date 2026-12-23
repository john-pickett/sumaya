import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { colors } from '../theme';

/** The puppy in a sun that swells for 4 seconds and settles for 5, slow enough to breathe along with. */
export default function Sun({ size }: { size: number }) {
  const breath = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (reduceMotion) {
      breath.setValue(0.5);
      return;
    }
    const step = (toValue: number, duration: number) =>
      Animated.timing(breath, { toValue, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([step(1, 4000), step(0, 5000)]));
    loop.start();
    return () => loop.stop();
  }, [breath, reduceMotion]);

  const glow = {
    opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.9] }),
    transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] }) }],
  };
  const ring = (grow: number, alpha: string) => {
    const diameter = size * (1 + grow * 2);
    return [
      styles.ring,
      { width: diameter, height: diameter, borderRadius: diameter / 2, top: -size * grow, left: -size * grow },
      { backgroundColor: colors.sun + alpha },
      glow,
    ];
  };

  return (
    <View style={{ width: size, height: size, margin: size * 0.14 }}>
      <Animated.View style={ring(0.14, '59')} />
      <Animated.View style={ring(0.06, '80')} />
      <Image
        source={require('../../assets/puppy.jpg')}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute' },
});
