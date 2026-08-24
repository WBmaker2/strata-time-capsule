# 테스트와 QA

## 자동 검증

저장소 루트에서 Bun 명령을 실행합니다.

```bash
bun install --frozen-lockfile
bun run test
bun run build
```

현재 `package.json`에는 다음 보조 명령도 있습니다.

```bash
bun run typecheck
bun run test:ci
bun run test:watch
```

`build`는 `tsc -b`와 `vite build`를 함께 실행하므로 타입 오류와 번들 오류를 모두 확인합니다. `test`와 `test:ci`는 Vitest를 사용합니다.

## 테스트 범위

- `test/relativeDating.test.ts`: 위·아래 형성 순서, 관입, 침식 관계의 순수 함수
- `test/strataValidation.test.ts`: 순서·필수 근거 판정
- `test/investigationState.test.ts`: 미션 단계 전이, 제출 결과 보존, 리셋
- `test/dataIntegrity.test.ts`: 정적 미션·화석·사건 데이터 무결성
- `test/appSmoke.test.tsx`: 실제 React DOM 마운트로 관찰부터 결과까지의 흐름, 게이트, 재마운트 초기화
- `test/visualSnapshot.test.tsx`: 화면 구조와 접근성 속성 회귀
- `test/resultCard.test.ts`: 결과 판정 요약과 모호한 구간 안내
- `test/errorBoundary.test.tsx`: 오류 화면과 새로고침 안내

특정 파일만 확인할 때는 Vitest 인자를 넘깁니다.

```bash
bun run test -- test/appSmoke.test.tsx test/visualSnapshot.test.tsx
```

## 브라우저 확인

현재 저장소에는 별도의 브라우저 자동화 스크립트가 없으므로 `bun run dev` 후 실제 브라우저에서 다음을 확인합니다.

1. `조사 시작`부터 `관찰 완료`까지 이동하고, 단면의 층 카드와 SVG 층을 키보드로 선택합니다.
2. 오래된 층부터 1차 순서를 배치하고, 잘못된 순서 제출 시 피드백 모달에서 계속 진행할 수 있는지 확인합니다.
3. 참고 자료를 열기 전에는 `최종 순서 세우기`가 막혀 있는지 확인합니다.
4. 최종 순서에서 필수 근거를 빠뜨리면 한국어 오류 안내가 보이고 사건 단계로 넘어가지 않는지 확인합니다.
5. 사건 순서와 회고를 제출한 뒤 결과의 맞음·다시 확인 상태를 확인합니다.
6. 헤더의 `업데이트 내역`을 미션 중 열고 닫으며, Escape와 원래 버튼 포커스 복귀를 확인합니다.
7. 새로고침하면 서버 복구 없이 초기 화면으로 돌아가는지 확인합니다.
8. 좁은 모바일 폭에서 가로 넘침이 없고, 주요 버튼을 충분한 터치 영역으로 누를 수 있는지 확인합니다.

브라우저 확인 결과를 배포 완료나 공개 URL 검증으로 간주하지 않습니다. 이 문서는 로컬 개발·테스트 절차만 기록합니다.
