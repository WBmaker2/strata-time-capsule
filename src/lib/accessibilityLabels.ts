// 사양서 12절 접근성. 화면 낭독기가 위치 관계를 자연스럽게 읽도록.
import type { Stratum } from '@/types';

/** 대상 층이 다른 층의 위/아래 어디에 있는지 설명하는 라벨 생성. */
export function positionLabel(target: Stratum, all: Stratum[]): string {
  const name = (id: string) => all.find((s) => s.id === id)?.name ?? id;
  const above = all
    .filter((s) => s.kind === 'layer' && s.position.y < target.position.y)
    .map((s) => name(s.id));
  const below = all
    .filter((s) => s.kind === 'layer' && s.position.y > target.position.y)
    .map((s) => name(s.id));
  const parts: string[] = [`${target.name}`];
  if (above.length) parts.push(`${joinNames(above)} 아래에 있음`);
  if (below.length) parts.push(`${joinNames(below)} 위에 있음`);
  return parts.join(', ');
}

/** 마지막 글자의 받침에 맞춰 이름을 자연스럽게 연결합니다. */
function hasFinalConsonant(name: string): boolean {
  const last = name.trim().at(-1);
  if (!last) return false;
  const code = last.codePointAt(0) ?? 0;
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

export function joinNames(names: string[]): string {
  if (names.length === 1) return names[0];
  if (names.length === 2) {
    return `${names[0]}${hasFinalConsonant(names[0]) ? '과' : '와'} ${names[1]}`;
  }
  return `${names.slice(0, -1).join(', ')}, 그리고 ${names.at(-1)}`;
}

/** 사양서 11.3: 암맥 라벨 */
export function intrusionLabel(intrusion: Stratum): string {
  return `${intrusion.name}, 여러 층을 가로지름`;
}

/** 사양서 11.3: 침식면 라벨 */
export function erosionLabel(erosion: Stratum): string {
  return `${erosion.name}, 기록이 끊긴 구간(빈 공간)`;
}
