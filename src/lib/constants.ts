export type ModeKey = 'android-light' | 'android-dark' | 'ios-light' | 'ios-dark';
export type ZoneKey = 'top' | 'center' | 'bottom';

export interface Mode {
  key: ModeKey;
  platform: 'android' | 'ios';
  theme: 'light' | 'dark';
  label: string;
}

export const MODES: Mode[] = [
  { key: 'android-light', platform: 'android', theme: 'light', label: 'Pixel 10 · Light' },
  { key: 'android-dark',  platform: 'android', theme: 'dark',  label: 'Pixel 10 · Dark'  },
  { key: 'ios-light',     platform: 'ios',     theme: 'light', label: 'iPhone 17 · Light' },
  { key: 'ios-dark',      platform: 'ios',     theme: 'dark',  label: 'iPhone 17 · Dark'  },
];

export const ZONES: ZoneKey[] = ['top', 'center', 'bottom'];

export const ZONE_META: Record<ZoneKey, { color: string; label: string; desc: string }> = {
  top:    { color: 'red', label: 'Top Lottie',    desc: 'Animated layer over the top color area' },
  center: { color: 'grn', label: 'Center Lottie', desc: 'Middle animated layer' },
  bottom: { color: 'blu', label: 'Bottom Lottie', desc: 'Lower animated layer' },
};
