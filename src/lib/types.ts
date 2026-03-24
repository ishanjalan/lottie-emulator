export interface ZoneState {
  json: Record<string, unknown> | null;
  jsonRaw: string;
  fileName: string;
  link: string;
}

export interface ModeState {
  top: ZoneState;
  center: ZoneState;
  bottom: ZoneState;
  topColor: string;
  gradient1: { start: string; end: string };
}

export type LottieInstance = { destroy(): void } | null;
