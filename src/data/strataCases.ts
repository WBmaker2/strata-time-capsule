// 사양서 9절 미션 구성 + 7.2절 자료 모델. 6개 미션 단면·단서·사건·정답.
// 좌표계: y는 아래로 증가(0=맨 위). 같은 단면에서 y가 클수록 아래=더 오래됨(사양서 5.2).
// acceptedOrders / acceptedEventOrders는 모두 오래된→새로운 순.
import type { StrataCase } from '@/types';
import { FOSSIL_BY_ID } from './fossilClues';

/** 공유 화석을 appearsIn만 덮어서 인라인 복제(사양서 5.3, 7.2). */
const fossil = (id: string, appearsIn: string[]) => ({
  ...FOSSIL_BY_ID[id],
  appearsIn,
});

// ──────────────────────────────────────────────────────────────────────────
// 미션 m0: 단면 읽기 훈련 (튜토리얼) — 수평 3층, 누중 원리 only
const m0: StrataCase = {
  id: 'm0',
  title: '단면 읽기 훈련',
  isTutorial: true,
  hasAmbiguity: false,
  brief:
    '훈련용 단면이에요. 세 층이 수평으로 쌓여 있어요. 변형되지 않은 단면에서는 아래층이 더 먼저 형성되었어요. ' +
    '정확한 연도는 알 수 없고, 순서만 알 수 있어요. 먼저 형성된 층부터 차례로 놓아 보세요.',
  strata: [
    { id: 'm0-top', name: '위층', kind: 'layer', visualPattern: 'sand', colorVar: '--st-m0-top',
      fossilIds: ['f-leaf'], position: { x: 0, y: 0, width: 100, height: 25 }, condition: 'undisturbed' },
    { id: 'm0-middle', name: '중간층', kind: 'layer', visualPattern: 'thin-lines', colorVar: '--st-m0-middle',
      fossilIds: ['f-shell'], position: { x: 0, y: 25, width: 100, height: 25 }, condition: 'undisturbed' },
    { id: 'm0-bottom', name: '아래층', kind: 'layer', visualPattern: 'coarse', colorVar: '--st-m0-bottom',
      fossilIds: ['f-trilobite'], position: { x: 0, y: 50, width: 100, height: 25 }, condition: 'undisturbed' },
  ],
  fossils: [
    fossil('f-trilobite', ['m0-bottom']),
    fossil('f-shell', ['m0-middle']),
    fossil('f-leaf', ['m0-top']),
  ],
  events: [
    { id: 'm0-dep-bottom', label: '아래층 퇴적', orderIndex: 0, evidenceIds: ['m0-bottom'],
      explanation: '가장 아래층이 먼저 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm0-dep-middle', label: '중간층 퇴적', orderIndex: 1, evidenceIds: ['m0-middle'],
      explanation: '그 위에 중간층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm0-dep-top', label: '위층 퇴적', orderIndex: 2, evidenceIds: ['m0-top'],
      explanation: '마지막으로 위층이 쌓였어요.', reasonKind: 'superposition' },
  ],
  requiredReasonIds: ['r-superposition'],
  acceptedOrders: [['m0-bottom', 'm0-middle', 'm0-top']],
  acceptedEventOrders: [['m0-dep-bottom', 'm0-dep-middle', 'm0-dep-top']],
};

// ──────────────────────────────────────────────────────────────────────────
// 미션 m1: 푸른 절벽 세 층 복원 — 색 이름 3층, 누중 원리 첫 성공
const m1: StrataCase = {
  id: 'm1',
  title: '푸른 절벽 세 층 복원',
  isTutorial: false,
  hasAmbiguity: false,
  brief:
    '푸른 절벽의 세 층이에요. 색과 무늬로 이름을 붙였어요. 변형되지 않은 단면이므로 아래층이 더 먼저 형성되었어요. ' +
    '오래된 층부터 새로운 층 순으로 배열해 보세요.',
  strata: [
    { id: 'm1-yellow', name: '노란층', kind: 'layer', visualPattern: 'sand', colorVar: '--st-m1-yellow',
      fossilIds: ['f-fish'], position: { x: 0, y: 0, width: 100, height: 25 }, condition: 'undisturbed' },
    { id: 'm1-brown', name: '갈색층', kind: 'layer', visualPattern: 'thin-lines', colorVar: '--st-m1-brown',
      fossilIds: ['f-leaf'], position: { x: 0, y: 25, width: 100, height: 25 }, condition: 'undisturbed' },
    { id: 'm1-gray', name: '회색층', kind: 'layer', visualPattern: 'mud', colorVar: '--st-m1-gray',
      fossilIds: ['f-shell'], position: { x: 0, y: 50, width: 100, height: 25 }, condition: 'undisturbed' },
  ],
  fossils: [
    fossil('f-shell', ['m1-gray']),
    fossil('f-leaf', ['m1-brown']),
    fossil('f-fish', ['m1-yellow']),
  ],
  events: [
    { id: 'm1-dep-gray', label: '회색층 퇴적', orderIndex: 0, evidenceIds: ['m1-gray'],
      explanation: '회색층이 가장 먼저 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm1-dep-brown', label: '갈색층 퇴적', orderIndex: 1, evidenceIds: ['m1-brown'],
      explanation: '그 위에 갈색층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm1-dep-yellow', label: '노란층 퇴적', orderIndex: 2, evidenceIds: ['m1-yellow'],
      explanation: '마지막으로 노란층이 쌓였어요.', reasonKind: 'superposition' },
  ],
  requiredReasonIds: ['r-superposition'],
  acceptedOrders: [['m1-gray', 'm1-brown', 'm1-yellow']],
  acceptedEventOrders: [['m1-dep-gray', 'm1-dep-brown', 'm1-dep-yellow']],
};

// ──────────────────────────────────────────────────────────────────────────
// 미션 m2: 화석 표본실 연결 — 두 단면, 같은 화석 비교, 모호성 허용
// 단면 L(x:0,w:45)과 단면 R(x:55,w:45). f-shell이 L-아래층과 R-중간층에 모두 등장.
// 같은 화석은 "비슷한 시기일 수 있음" 단서지 절대 나이가 아님.
// 두 단면 사이 상대 순서는 확정 불가 → acceptedOrders 2개(모호성).
const m2: StrataCase = {
  id: 'm2',
  title: '화석 표본실 연결',
  isTutorial: false,
  hasAmbiguity: true,
  brief:
    '떨어진 두 단면을 나란히 놓았어요. 같은 화석이 들어 있는 층끼리 비슷한 시기일 수 있어요. ' +
    '하지만 화석만으로 정확한 나이를 알 수는 없어요. 각 단면 안의 순서를 세우고, 같은 화석층을 이어 보세요.',
  strata: [
    { id: 'm2-L-top', name: '왼쪽 위층', kind: 'layer', visualPattern: 'sand', colorVar: '--st-m2-L-top',
      fossilIds: ['f-fish'], position: { x: 0, y: 0, width: 45, height: 25 }, condition: 'undisturbed' },
    { id: 'm2-L-mid', name: '왼쪽 중간층', kind: 'layer', visualPattern: 'thin-lines', colorVar: '--st-m2-L-mid',
      fossilIds: ['f-leaf'], position: { x: 0, y: 25, width: 45, height: 25 }, condition: 'undisturbed' },
    { id: 'm2-L-bot', name: '왼쪽 아래층', kind: 'layer', visualPattern: 'mud', colorVar: '--st-m2-L-bot',
      fossilIds: ['f-shell'], position: { x: 0, y: 50, width: 45, height: 25 }, condition: 'undisturbed' },
    { id: 'm2-R-top', name: '오른쪽 위층', kind: 'layer', visualPattern: 'coarse', colorVar: '--st-m2-R-top',
      fossilIds: ['f-leaf'], position: { x: 55, y: 0, width: 45, height: 25 }, condition: 'undisturbed' },
    { id: 'm2-R-mid', name: '오른쪽 중간층', kind: 'layer', visualPattern: 'thin-lines', colorVar: '--st-m2-R-mid',
      fossilIds: ['f-shell'], position: { x: 55, y: 25, width: 45, height: 25 }, condition: 'undisturbed' },
    { id: 'm2-R-bot', name: '오른쪽 아래층', kind: 'layer', visualPattern: 'mud', colorVar: '--st-m2-R-bot',
      fossilIds: ['f-trilobite'], position: { x: 55, y: 50, width: 45, height: 25 }, condition: 'undisturbed' },
  ],
  fossils: [
    fossil('f-shell', ['m2-L-bot', 'm2-R-mid']),
    fossil('f-leaf', ['m2-L-mid', 'm2-R-top']),
    fossil('f-fish', ['m2-L-top']),
    fossil('f-trilobite', ['m2-R-bot']),
    {
      id: 'm2-warning', label: '화석 비교 주의',
      description: '같은 화석은 층을 비교하는 단서지만, 화석 하나만으로 모든 층의 정확한 나이를 알 수는 없어요.',
      appearsIn: [], reliability: 'insufficient-alone',
    },
  ],
  events: [
    { id: 'm2-dep-R-bot', label: '오른쪽 아래층 퇴적', orderIndex: 0, evidenceIds: ['m2-R-bot'],
      explanation: '오른쪽 단면의 가장 아래층이 먼저 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm2-dep-L-bot', label: '왼쪽 아래층 퇴적', orderIndex: 1, evidenceIds: ['m2-L-bot'],
      explanation: '왼쪽 아래층. 조개 화석이 오른쪽 중간층과 같아요.', reasonKind: 'fossil-match' },
    { id: 'm2-dep-R-mid', label: '오른쪽 중간층 퇴적', orderIndex: 2, evidenceIds: ['m2-R-mid'],
      explanation: '오른쪽 중간층. 같은 조개 화석으로 비슷한 시기일 수 있어요.', reasonKind: 'fossil-match' },
    { id: 'm2-dep-L-mid', label: '왼쪽 중간층 퇴적', orderIndex: 3, evidenceIds: ['m2-L-mid'],
      explanation: '왼쪽 중간층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm2-dep-L-top', label: '왼쪽 위층 퇴적', orderIndex: 4, evidenceIds: ['m2-L-top'],
      explanation: '왼쪽 위층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm2-dep-R-top', label: '오른쪽 위층 퇴적', orderIndex: 5, evidenceIds: ['m2-R-top'],
      explanation: '오른쪽 위층이 쌓였어요.', reasonKind: 'superposition' },
  ],
  requiredReasonIds: ['r-superposition', 'r-fossil'],
  // L-bot과 R-mid는 같은 화석(비슷한 시기). 둘 사이 순서는 확정 불가 → 2개 허용 순서.
  acceptedOrders: [
    ['m2-R-bot', 'm2-L-bot', 'm2-R-mid', 'm2-L-mid', 'm2-L-top', 'm2-R-top'],
    ['m2-R-bot', 'm2-R-mid', 'm2-L-bot', 'm2-L-mid', 'm2-L-top', 'm2-R-top'],
  ],
  acceptedEventOrders: [
    ['m2-dep-R-bot', 'm2-dep-L-bot', 'm2-dep-R-mid', 'm2-dep-L-mid', 'm2-dep-L-top', 'm2-dep-R-top'],
    ['m2-dep-R-bot', 'm2-dep-R-mid', 'm2-dep-L-bot', 'm2-dep-L-mid', 'm2-dep-L-top', 'm2-dep-R-top'],
  ],
};

// ──────────────────────────────────────────────────────────────────────────
// 미션 m3: 암맥 관입 사건 — 3층 + 세로 암맥, 가로지름=나중
const m3: StrataCase = {
  id: 'm3',
  title: '암맥 관입 사건',
  isTutorial: false,
  hasAmbiguity: false,
  brief:
    '세 층을 세로로 가로지르는 밝은 암맥이 있어요. 가로지르는 구조는 가로지른 층보다 나중에 생겼어요. ' +
    '층 순서를 세우고, 암맥 사건이 가장 마지막에 오도록 배열해 보세요.',
  strata: [
    { id: 'm3-top', name: '위층', kind: 'layer', visualPattern: 'sand', colorVar: '--st-m3-top',
      fossilIds: ['f-leaf'], position: { x: 0, y: 0, width: 100, height: 25 }, condition: 'undisturbed' },
    { id: 'm3-middle', name: '중간층', kind: 'layer', visualPattern: 'thin-lines', colorVar: '--st-m3-middle',
      fossilIds: ['f-shell'], position: { x: 0, y: 25, width: 100, height: 25 }, condition: 'undisturbed' },
    { id: 'm3-bottom', name: '아래층', kind: 'layer', visualPattern: 'coarse', colorVar: '--st-m3-bottom',
      fossilIds: ['f-trilobite'], position: { x: 0, y: 50, width: 100, height: 25 }, condition: 'undisturbed' },
    { id: 'm3-dike', name: '암맥(가로지름)', kind: 'intrusion', visualPattern: 'bright-line', colorVar: '--st-m3-dike',
      fossilIds: [], position: { x: 45, y: 0, width: 10, height: 75 }, condition: 'undisturbed' },
  ],
  fossils: [
    fossil('f-trilobite', ['m3-bottom']),
    fossil('f-shell', ['m3-middle']),
    fossil('f-leaf', ['m3-top']),
  ],
  events: [
    { id: 'm3-dep-bottom', label: '아래층 퇴적', orderIndex: 0, evidenceIds: ['m3-bottom'],
      explanation: '아래층이 먼저 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm3-dep-middle', label: '중간층 퇴적', orderIndex: 1, evidenceIds: ['m3-middle'],
      explanation: '중간층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm3-dep-top', label: '위층 퇴적', orderIndex: 2, evidenceIds: ['m3-top'],
      explanation: '위층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm3-intrusion', label: '암맥 관입', orderIndex: 3, evidenceIds: ['m3-dike'],
      explanation: '암맥이 세 층을 모두 가로질러 생겼어요. 가로지른 층보다 나중이에요.', reasonKind: 'cross-cutting' },
  ],
  requiredReasonIds: ['r-superposition', 'r-cross-cutting'],
  acceptedOrders: [['m3-bottom', 'm3-middle', 'm3-top']],
  acceptedEventOrders: [['m3-dep-bottom', 'm3-dep-middle', 'm3-dep-top', 'm3-intrusion']],
};

// ──────────────────────────────────────────────────────────────────────────
// 미션 m4: 침식으로 사라진 기록 — 오래된 층 + 침식면 + 새 층, 빈틈=끊긴 기록
// 침식면/휴지는 "층"이 아니므로 acceptedOrders에는 층 2개만.
const m4: StrataCase = {
  id: 'm4',
  title: '침식으로 사라진 기록',
  isTutorial: false,
  hasAmbiguity: true, // 휴지(빈틈) 기간은 알 수 없음
  brief:
    '아래에 오래된 층이 있고, 그 위 경계가 깎여 있어요. 빈틈은 층이 없었다는 뜻이 아니라 기록이 끊겼을 수 있어요. ' +
    '빈틈을 새 층으로 채우지 말고, 침식 → 휴지 → 새 퇴적 순서로 사건을 배열해 보세요.',
  strata: [
    { id: 'm4-new', name: '새 위층', kind: 'layer', visualPattern: 'sand', colorVar: '--st-m4-new',
      fossilIds: ['f-leaf'], position: { x: 0, y: 15, width: 100, height: 30 }, condition: 'undisturbed' },
    { id: 'm4-erosion', name: '침식면(빈틈)', kind: 'erosionSurface', visualPattern: 'dashed', colorVar: '--st-m4-erosion',
      fossilIds: [], position: { x: 0, y: 45, width: 100, height: 10 }, condition: 'cut-away' },
    { id: 'm4-old', name: '오래된 아래층', kind: 'layer', visualPattern: 'coarse', colorVar: '--st-m4-old',
      fossilIds: ['f-trilobite'], position: { x: 0, y: 55, width: 100, height: 25 }, condition: 'undisturbed' },
  ],
  fossils: [
    fossil('f-trilobite', ['m4-old']),
    fossil('f-leaf', ['m4-new']),
  ],
  events: [
    { id: 'm4-dep-old', label: '오래된 층 퇴적', orderIndex: 0, evidenceIds: ['m4-old'],
      explanation: '먼저 오래된 아래층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm4-erosion', label: '침식(층이 깎임)', orderIndex: 1, evidenceIds: ['m4-erosion'],
      explanation: '그 위 일부가 깎여 나갔어요.', reasonKind: 'erosion-gap' },
    { id: 'm4-gap', label: '휴지(기록이 끊김)', orderIndex: 2, evidenceIds: ['m4-erosion'],
      explanation: '얼마나 오래 끊겼는지는 이 자료만으로 알 수 없어요.', reasonKind: 'insufficient' },
    { id: 'm4-dep-new', label: '새 층 퇴적', orderIndex: 3, evidenceIds: ['m4-new'],
      explanation: '빈틈 위에 새 층이 다시 쌓였어요.', reasonKind: 'superposition' },
  ],
  requiredReasonIds: ['r-superposition', 'r-erosion'],
  acceptedOrders: [['m4-old', 'm4-new']],
  acceptedEventOrders: [['m4-dep-old', 'm4-erosion', 'm4-gap', 'm4-dep-new']],
};

// ──────────────────────────────────────────────────────────────────────────
// 미션 m5: 지층 시간 캡슐 최종 복원 — 기울어진 3층 + 화석 + 암맥 + 침식면
// 기울어졌지만 뒤집히지 않았으므로 누중 원리 적용 가능(사양서 5.2).
const m5: StrataCase = {
  id: 'm5',
  title: '지층 시간 캡슐 최종 복원',
  isTutorial: false,
  hasAmbiguity: true,
  brief:
    '한 단면에 기울어진 세 층, 화석, 암맥, 침식면이 모두 있어요. 단서 없이 1차 순서를 먼저 적고, ' +
    '단서를 하나씩 열며 수정해 보세요. 마지막에 "나는 ___ 단서 때문에 ___의 순서를 ___에서 ___로 바꾸었어요" 문장을 완성해요.',
  strata: [
    { id: 'm5-erosion', name: '침식면(빈틈)', kind: 'erosionSurface', visualPattern: 'dashed', colorVar: '--st-m5-erosion',
      fossilIds: [], position: { x: 0, y: 5, width: 100, height: 5 }, condition: 'cut-away' },
    { id: 'm5-top', name: '기울어진 위층', kind: 'layer', visualPattern: 'sand-tilted', colorVar: '--st-m5-top',
      fossilIds: ['f-fish'], position: { x: 0, y: 10, width: 100, height: 20 }, condition: 'tilted' },
    { id: 'm5-middle', name: '기울어진 중간층', kind: 'layer', visualPattern: 'thin-lines-tilted', colorVar: '--st-m5-middle',
      fossilIds: ['f-leaf'], position: { x: 0, y: 30, width: 100, height: 20 }, condition: 'tilted' },
    { id: 'm5-bottom', name: '기울어진 아래층', kind: 'layer', visualPattern: 'coarse-tilted', colorVar: '--st-m5-bottom',
      fossilIds: ['f-shell', 'f-trilobite'], position: { x: 0, y: 50, width: 100, height: 20 }, condition: 'tilted' },
    { id: 'm5-dike', name: '암맥(가로지름)', kind: 'intrusion', visualPattern: 'bright-line', colorVar: '--st-m5-dike',
      fossilIds: [], position: { x: 45, y: 5, width: 10, height: 65 }, condition: 'undisturbed' },
  ],
  fossils: [
    fossil('f-shell', ['m5-bottom']),
    fossil('f-trilobite', ['m5-bottom']),
    fossil('f-leaf', ['m5-middle']),
    fossil('f-fish', ['m5-top']),
  ],
  events: [
    { id: 'm5-dep-bottom', label: '아래층 퇴적', orderIndex: 0, evidenceIds: ['m5-bottom'],
      explanation: '기울어진 아래층이 먼저 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm5-dep-middle', label: '중간층 퇴적', orderIndex: 1, evidenceIds: ['m5-middle'],
      explanation: '중간층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm5-dep-top', label: '위층 퇴적', orderIndex: 2, evidenceIds: ['m5-top'],
      explanation: '위층이 쌓였어요.', reasonKind: 'superposition' },
    { id: 'm5-erosion', label: '침식(층이 깎임)', orderIndex: 3, evidenceIds: ['m5-erosion'],
      explanation: '윗부분이 깎여 침식면이 생겼어요.', reasonKind: 'erosion-gap' },
    { id: 'm5-intrusion', label: '암맥 관입', orderIndex: 4, evidenceIds: ['m5-dike'],
      explanation: '암맥이 모든 층과 침식면을 가로질러 생겼어요. 가장 나중이에요.', reasonKind: 'cross-cutting' },
  ],
  requiredReasonIds: ['r-superposition', 'r-fossil', 'r-cross-cutting', 'r-erosion'],
  acceptedOrders: [['m5-bottom', 'm5-middle', 'm5-top']],
  acceptedEventOrders: [['m5-dep-bottom', 'm5-dep-middle', 'm5-dep-top', 'm5-erosion', 'm5-intrusion']],
};

// ──────────────────────────────────────────────────────────────────────────
export const STRATA_CASES: StrataCase[] = [m0, m1, m2, m3, m4, m5];

/** id로 미션을 찾는다. 없으면 undefined. */
export function getCaseById(id: string): StrataCase | undefined {
  return STRATA_CASES.find((c) => c.id === id);
}
