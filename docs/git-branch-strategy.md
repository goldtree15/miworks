# Git 브랜치 전략

버전: **v1.0** · 확정: 2026-12-17 · 내용 추가·변경 시 버전업(v1.1 …)

1인 개발(밤: PC의 Cursor, 낮: 클라우드의 Claude) 기준의 브랜치 운영 규칙이다. 2026-12-17 결정.

## 브랜치 구성

| 브랜치 | 역할 | 만드는 곳 | 합치는 곳 |
|---|---|---|---|
| `master` | 운영. 여기에 합쳐진 코드만 운영 서버에 배포한다. 기본 브랜치. | - | - |
| `develop` | 개발 서버. 기능을 모아 테스트한다. | `master` | `master` (릴리스 PR) |
| `feature/<기능명>` | 기능 작업. | `develop` | `develop` (PR) |
| `hotfix/<내용>` | 운영 긴급 수정. | `master` | `master`와 `develop` 모두 |

- 기존 `main` 브랜치는 `master`로 대체한다. 새 작업은 `main`을 기준으로 하지 않는다.
- 도구가 자동으로 붙이는 접두사(`cursor/*`, `claude/*`)는 `feature/*`와 같은 취급이다. 반드시 `develop`에서 만들고 `develop`으로 PR을 올린다.

## 반영 흐름

1. 로컬/클라우드: `develop`에서 `feature/*` 브랜치를 만들어 작업하고 푸시한다.
2. 개발: `feature/*` → `develop` PR을 올려 합친다. (개발 서버 자동 배포: 미확정, 아래 참고)
3. 운영: 개발 서버에서 확인이 끝나면 `develop` → `master` PR을 올리고, 합친 뒤 태그(`v1.0.0` 형식)를 붙여 운영에 배포한다. 운영 반영은 항상 사람이 직접 승인한다.
4. 긴급 수정: `master`에서 `hotfix/*`를 만들고, `master`로 PR → 태그 → `develop`에도 합친다.

## 보호 규칙

- `master`, `develop`은 직접 푸시를 막고 PR로만 합친다. 강제 푸시와 삭제도 막는다.
- 에이전트(Cursor, Claude)는 `master`, `develop`에 직접 커밋·푸시하지 않는다.

## 미확정

- 개발/운영 서버 위치와 배포 자동화(GitHub Actions). 서버 정보가 정해지면 `develop` 푸시 → 개발 서버, 태그 → 운영 서버(수동 승인)로 구성한다.
- CI 워크플로(`.github/workflows/ci.yml`)의 `push` 대상 브랜치는 `master`, `develop`으로 맞춘다.

## 로컬 클론 갱신 (PC 등 기존 클론)

`main`이 `master`로 바뀐 뒤 한 번 실행한다. 커밋하지 않은 변경은 그대로 남는다.

```bash
git fetch origin --prune
git branch -m main master            # 로컬 main이 있으면 이름 변경
git branch -u origin/master master
git remote set-head origin -a
git branch --track develop origin/develop   # develop 로컬 브랜치 생성
```

진행 중인 작업 브랜치는 `git rebase origin/develop`(또는 merge)로 `develop` 기준에 맞춘다.

---

## 버전 이력

| 버전 | 일자 | 내용 |
|---|---|---|
| v1.0 | 2026-12-17 | 확정 (2026-12-17 결정). 버전 표기 시작(2026-12-18) |
