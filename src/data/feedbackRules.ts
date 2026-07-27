// 사양서 10.2절 근거 종류 + 5.1절 반복 안내문. 색 외에 아이콘·글자 병용(사양서 12절).
import type { ReasonKind } from '@/types';

export type ReasonCard = {
  id: string;
  kind: ReasonKind;
  /** 학생용 짧은 라벨 */
  label: string;
  /** emoji (색 외 단서) */
  icon: string;
  /** 언제 쓰는지 */
  description: string;
};

export const REASON_CARDS: ReasonCard[] = [
  { id: 'r-superposition', kind: 'superposition', label: '아래·위 위치', icon: '↕️',
    description: '변형되지 않은 단면에서 아래층이 더 먼저 형성되었음을 근거로 써요.' },
  { id: 'r-fossil', kind: 'fossil-match', label: '같은 화석', icon: '🦴',
    description: '같은 화석이 들어 있는 층끼리 비슷한 시기일 수 있음을 근거로 써요.' },
  { id: 'r-cross-cutting', kind: 'cross-cutting', label: '가로지름', icon: '⚡',
    description: '암맥이 층을 가로지르면 암맥이 더 나중임을 근거로 써요.' },
  { id: 'r-erosion', kind: 'erosion-gap', label: '깎임(빈틈)', icon: '📉',
    description: '잘린 부분은 기록이 끊긴 것이지 새 층이 아님을 근거로 써요.' },
  { id: 'r-condition', kind: 'condition-check', label: '단면 조건', icon: '🔍',
    description: '기울어짐·뒤집힘 여부를 먼저 확인했음을 근거로 써요.' },
  { id: 'r-insufficient', kind: 'insufficient', label: '판단 보류', icon: '🤔',
    description: '자료가 부족해 순서를 확정할 수 없는 구간임을 근거로 써요.' },
];

export const REASON_BY_ID: Record<string, ReasonCard> = Object.fromEntries(
  REASON_CARDS.map((r) => [r.id, r]),
);

/** 사양서 5.1절 반복 안내문 - 상대 연대임을 강조. */
export const RELATIVE_AGE_NOTICE =
  '이 앱에서 오래되었다는 말은 정확한 나이가 아니라 형성 순서가 앞선다는 뜻입니다.';

/** 사양서 17절 결과 카드 "더 생각해 보기" 질문 템플릿 */
export const REFLECTION_PROMPTS = [
  '내가 처음에 세운 순서와 다른 점은 무엇인가요?',
  '어떤 단서가 내 생각을 바꾸게 했나요?',
  '자료가 부족해 확정할 수 없었던 구간은 어디인가요?',
];
