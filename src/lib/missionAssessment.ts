import type { MissionAssessment } from '@/types';

/** 아직 제출하지 않은 미션 판정 결과의 기본값. */
export function emptyMissionAssessment(): MissionAssessment {
  return {
    firstOrder: null,
    finalOrder: null,
    reasons: null,
    eventOrder: null,
  };
}
