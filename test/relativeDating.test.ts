import { describe, it, expect } from 'vitest';
import {
  inferVerticalOrder,
  canApplySuperposition,
  groupByFossil,
  strataCutByIntrusion,
  classifyAroundErosion,
} from '@/lib/relativeDating';
import type { Stratum, StrataCase } from '@/types';

// 사양서 7.2절: StrataCase 자료 모델 참조용(이 파일의 타입 계약 보존).
export type _StrataCaseRef = StrataCase;

const layer = (id: string, y: number, condition: 'undisturbed' | 'tilted' | 'overturned' = 'undisturbed'): Stratum => ({
  id, name: id, kind: 'layer', visualPattern: 'p', colorVar: '--c', fossilIds: [],
  position: { x: 0, y, width: 100, height: 20 }, condition,
});

describe('canApplySuperposition (사양서 5.2, 15.1)', () => {
  it('변형되지 않은 층은 누중 원리 적용 가능', () => {
    expect(canApplySuperposition(layer('a', 0, 'undisturbed'))).toBe(true);
  });
  it('기울어진 층도 위아래 좌표로 판단 가능(뒤집히지 않음)', () => {
    expect(canApplySuperposition(layer('a', 0, 'tilted'))).toBe(true);
  });
  it('뒤집힌 층은 자동 적용 금지', () => {
    expect(canApplySuperposition(layer('a', 0, 'overturned'))).toBe(false);
  });
});

describe('inferVerticalOrder (사양서 5.2, 15.1)', () => {
  it('아래층(y 클수록)이 더 오래된 순서 반환', () => {
    const top = layer('top', 0);    // 위
    const mid = layer('mid', 20);
    const bot = layer('bot', 40);   // 아래 = 가장 오래
    expect(inferVerticalOrder([top, mid, bot])).toEqual(['bot', 'mid', 'top']);
  });
  it('뒤집힌 층이 섞이면 null 반환(자동 판단 불가)', () => {
    expect(inferVerticalOrder([layer('a', 0), layer('b', 20, 'overturned')])).toBeNull();
  });
});

describe('groupByFossil (사양서 5.3, 15.2)', () => {
  it('같은 화석을 가진 층끼리 묶음', () => {
    const strata = [
      { ...layer('a', 0), fossilIds: ['f1'] },
      { ...layer('b', 20), fossilIds: ['f1', 'f2'] },
      { ...layer('c', 40), fossilIds: ['f2'] },
    ] as Stratum[];
    const groups = groupByFossil(strata);
    expect(groups.f1).toEqual(['a', 'b']);
    expect(groups.f2).toEqual(['b', 'c']);
  });
});

// 사양서 5.4, 15.2: 암맥 관입 사건 판정
describe('strataCutByIntrusion (사양서 5.4, 15.2)', () => {
  it('암맥과 사각형이 겹치는 층을 모두 반환 (= 암맥보다 먼저 형성)', () => {
    const top = layer('top', 0);
    const mid = layer('mid', 20);
    const bot = layer('bot', 40);
    const intrusion: Stratum = {
      id: 'dike', name: '암맥', kind: 'intrusion', visualPattern: 'bright-line',
      colorVar: '--c-intrusion', fossilIds: [],
      position: { x: 40, y: 5, width: 8, height: 50 }, // 위아래로 두 층 관통
      condition: 'undisturbed',
    };
    expect(strataCutByIntrusion(intrusion, [top, mid, bot])).toEqual(['top', 'mid', 'bot']);
  });
  it('암맥과 겹치지 않는 층은 제외', () => {
    const far = { ...layer('far', 0), position: { x: 90, y: 0, width: 10, height: 20 } };
    const intrusion: Stratum = {
      id: 'dike', name: '암맥', kind: 'intrusion', visualPattern: 'bright-line',
      colorVar: '--c-intrusion', fossilIds: [],
      position: { x: 0, y: 0, width: 8, height: 20 }, condition: 'undisturbed',
    };
    expect(strataCutByIntrusion(intrusion, [far])).toEqual([]);
  });
});

// 사양서 5.5, 15.2: 침식면 기준 위/아래 분류 (부정합)
describe('classifyAroundErosion (사양서 5.5, 15.2)', () => {
  it('침식면 아래층은 older(기존), 위층은 newer(새 퇴적)', () => {
    const erosion: Stratum = {
      id: 'erosion', name: '침식면', kind: 'erosionSurface', visualPattern: 'dashed',
      colorVar: '--c-erosion', fossilIds: [],
      position: { x: 0, y: 30, width: 100, height: 5 }, condition: 'cut-away',
    };
    const above = layer('new', 0);   // 위 = 새 퇴적
    const below = layer('old', 50);  // 아래 = 기존
    const result = classifyAroundErosion(erosion, [erosion, above, below]);
    expect(result.older).toEqual(['old']);
    expect(result.newer).toEqual(['new']);
  });
});
