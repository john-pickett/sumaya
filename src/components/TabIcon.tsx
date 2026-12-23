import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type TabKey = 'meditate' | 'breathe' | 'journey' | 'settings';

const ICONS = {
  meditate: (
    <>
      <Circle cx="12" cy="4.5" r="2.5" />
      <Path d="M3 15.5l4.5-1.5L9.5 10h5l2 4 4.5 1.5M9.5 10v6M14.5 10v6M9.5 16C6 16.5 4 18 4 19.5S6 21 8 21h8c2 0 4 0 4-1.5s-2-3-5.5-3.5z" />
    </>
  ),
  breathe: (
    <Path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2" />
  ),
  journey: (
    <>
      <Rect x="3" y="4" width="18" height="17" rx="3" />
      <Path d="M8 2v4M16 2v4M3 10h18M8 14.5h.01M12 14.5h.01M16 14.5h.01" />
    </>
  ),
  settings: (
    <>
      <Path d="M3 6h9M18 6h3M3 12h3M12 12h9M3 18h10M19 18h2" />
      <Circle cx="15" cy="6" r="2.5" />
      <Circle cx="9" cy="12" r="2.5" />
      <Circle cx="16" cy="18" r="2.5" />
    </>
  ),
};

export default function TabIcon({ tab, color }: { tab: TabKey; color: string }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {ICONS[tab]}
    </Svg>
  );
}
