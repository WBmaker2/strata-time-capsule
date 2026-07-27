// 사양서 7.1, 5.3절 화석 단서. 모양·무늬·이름 함께(사양서 11.3).
import type { FossilClue } from '@/types';

export const FOSSIL_CLUES: FossilClue[] = [
  { id: 'f-trilobite', label: '삼엽충 화석', description: '둥근 몸이 여러 마디로 된 바다 생물.', appearsIn: [], reliability: 'supporting' },
  { id: 'f-shell', label: '조개 화석', description: '둥근 조개 껍데기 모양.', appearsIn: [], reliability: 'supporting' },
  { id: 'f-leaf', label: '식물 잎 화석', description: '잎맥이 선명한 식물 잎.', appearsIn: [], reliability: 'supporting' },
  { id: 'f-fish', label: '작은 물고기 화석', description: '지느러미가 있는 작은 물고기.', appearsIn: [], reliability: 'supporting' },
];

export const FOSSIL_BY_ID: Record<string, FossilClue> = Object.fromEntries(
  FOSSIL_CLUES.map((f) => [f.id, f]),
);
