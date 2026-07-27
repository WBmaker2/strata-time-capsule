// 사양서 5절 핵심 원리. 순수 함수 - React/DOM 의존 없음.
import type { Stratum, StratumCondition } from '@/types';

/**
 * 사양서 5.2: 변형되지 않거나 기울어지기만 한 층은 누중 원리 적용 가능.
 * 뒤집힌(overturned) 층은 자동 적용 금지 - 별도 조건 필요.
 */
export function canApplySuperposition(stratum: { condition: StratumCondition }): boolean {
  return stratum.condition === 'undisturbed' || stratum.condition === 'tilted';
}

/**
 * 사양서 5.2, 15.1: 아래층(y가 클수록 아래)이 더 오래된 순서 반환.
 * 뒤집힌 층이 섞이면 null(자동 판단 불가).
 */
export function inferVerticalOrder(strata: Stratum[]): string[] | null {
  const layers = strata.filter((s) => s.kind === 'layer');
  if (layers.some((s) => !canApplySuperposition(s))) return null;
  // y가 클수록 아래 = 더 오래됨. 내림차순 정렬.
  return [...layers]
    .sort((a, b) => b.position.y - a.position.y)
    .map((s) => s.id);
}

/** 사양서 5.3, 15.2: 같은 화석 id를 가진 층끼리 묶어 비교 단서 제공. */
export function groupByFossil(strata: Stratum[]): Record<string, string[]> {
  const groups: Record<string, string[]> = {};
  for (const s of strata) {
    for (const fid of s.fossilIds) {
      (groups[fid] ??= []).push(s.id);
    }
  }
  return groups;
}

/**
 * 사양서 5.4, 15.2: 암맥(intrusion)은 가로지른 층보다 나중 사건.
 * 암맥의 x/y 범위와 겹치는 층들을 반환(= 암맥보다 먼저 형성된 층).
 */
export function strataCutByIntrusion(intrusion: Stratum, strata: Stratum[]): string[] {
  const ip = intrusion.position;
  return strata
    .filter((s) => s.kind === 'layer')
    .filter((s) => {
      const sp = s.position;
      // 사각형 겹침(AABB) 검사
      return (
        ip.x < sp.x + sp.width && ip.x + ip.width > sp.x &&
        ip.y < sp.y + sp.height && ip.y + ip.height > sp.y
      );
    })
    .map((s) => s.id);
}

/**
 * 사양서 5.5, 15.2: 침식면(erosionSurface/cut-away) 기준 위/아래 분류.
 * 침식면 아래층은 기존(older), 위층은 새 퇴적(newer) → 부정합.
 */
export function classifyAroundErosion(
  erosion: Stratum,
  strata: Stratum[]
): { older: string[]; newer: string[] } {
  const layers = strata.filter((s) => s.kind === 'layer');
  return {
    older: layers.filter((s) => s.position.y > erosion.position.y).map((s) => s.id), // 아래 = 기존(오래됨)
    newer: layers.filter((s) => s.position.y < erosion.position.y).map((s) => s.id), // 위 = 새 퇴적
  };
}
