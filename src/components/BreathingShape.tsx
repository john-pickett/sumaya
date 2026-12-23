import { Animated } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { Exercise, Shape } from '../types/breathing';

type Props = {
  scale: Animated.Value;
  exercise: Exercise;
  size: number;
};

const SHAPES: Record<Shape, React.ReactNode> = {
  square: <Rect x="14" y="14" width="172" height="172" rx="22" />,
  circle: <Circle cx="100" cy="100" r="92" />,
  triangle: <Path d="M100 26 L182 170 H18 Z" strokeWidth="18" strokeLinejoin="round" />,
  star: (
    <Path
      d="M100 16 L125 70 L184 77 L140 117 L152 176 L100 146 L48 176 L60 117 L16 77 L75 70 Z"
      strokeWidth="12"
      strokeLinejoin="round"
    />
  ),
};

export default function BreathingShape({ scale, exercise, size }: Props) {
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale }] }}>
      <Svg width={size} height={size} viewBox="0 0 200 200" fill={exercise.color} stroke={exercise.color} strokeWidth={0}>
        {SHAPES[exercise.shape]}
      </Svg>
    </Animated.View>
  );
}
