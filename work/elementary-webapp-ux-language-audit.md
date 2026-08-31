# 학습자 문구 감사 장부

- 대상 학년: 초5~6
- 정적 후보 수집: `work/elementary-webapp-ux-language-candidates.md` (41개 파일, 812개 후보; 테스트·내부 ID 포함으로 수동 분류함)
- 정확성 원칙: 상대 연대, 누중 원리, 화석 비교, 관입, 침식 관련 사실과 판정 조건을 그대로 보존함

| issue-id | screen/state | surface | before | difficulty signals | after | intent/facts | probe | verification | status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EDU-LANG-001 | 첫 순서 | heading/button | `1차 순서 세우기` / `1차 순서 제출` | abstract-or-formal, inconsistent-action | `첫 순서 세우기` / `첫 순서 확인` | yes/yes | 버튼 결과를 “순서를 확인한다”로 예측 | confirmed | fixed |
| EDU-LANG-002 | 최종 순서 | button | `최종 순서 제출` | technical-or-internal | `최종 순서 확인` | yes/yes | 확인 뒤 사건 순서로 이동 예측 | confirmed | fixed |
| EDU-LANG-003 | 사건 순서 | button | `사건 순서 제출` | technical-or-internal | `사건 순서 확인` | yes/yes | 사건 배치를 확인한다고 재진술 | confirmed | fixed |
| EDU-LANG-004 | 생각 정리/결과 | label | `회고 문장`, `내가 쓴 회고` | abstract-or-formal | `생각 정리 문장`, `내가 쓴 설명` | yes/yes | 자신의 근거를 한 문장으로 설명 | confirmed | fixed |
| EDU-LANG-005 | 참고 자료 게이트 | feedback | `참고 자료를 먼저 열어봐요. ... 있어요!` | repeated-explanation, emphatic-tone | 마침표로 끝나는 직접적 안내 | yes/yes | 다음 행동으로 참고 자료 열기 선택 | confirmed | fixed |
| EDU-LANG-006 | 성공/마지막 | completion | `멋지게 해냈어요!`, `마쳤어요!` | emphatic-tone | 느낌표 없이 차분한 성취 안내 | yes/yes | 다음 미션 또는 처음으로 이동 | confirmed | fixed |

## 보존한 핵심 용어

- `상대 연대`, `형성 순서`, `퇴적`, `암맥`, `관입`, `침식`, `화석`, `근거`
- 새 교과 사실이나 정답 조건을 추가하지 않음.
- 자동 후보 수집기의 내부 ID·테스트 문자열은 학생 화면에 노출되지 않아 변환 대상에서 제외함.
