// 사양서 18절 업데이트 내역. 시작 화면 버튼이 표시.
export type UpdateEntry = { date: string; content: string };

export const UPDATE_LOG: UpdateEntry[] = [
  { date: '2026-07-27', content: '최초 MVP 설계: 지층 단면과 상대 연대 복원' },
  { date: '구현일', content: '세 층 훈련·화석 비교·암맥 사건 미션 추가' },
  { date: '개선일', content: '침식면과 판단 보류 선택 보강' },
  { date: '개선일', content: '모바일 단면 관찰과 키보드 접근성 개선' },
];
