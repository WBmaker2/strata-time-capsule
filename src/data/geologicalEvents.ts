// 사양서 5.4, 5.5절 사건 종류 라벨. 개별 미션의 이벤트는 strataCases.ts에 인라인.
export const EVENT_LABELS = {
  deposition: '퇴적(층이 쌓임)',
  erosion: '침식(층이 깎임)',
  intrusion: '관입(암맥이 지나감)',
  gap: '휴지(기록이 끊김)',
} as const;

export type EventKind = keyof typeof EVENT_LABELS;
