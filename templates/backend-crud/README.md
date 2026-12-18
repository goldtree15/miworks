# 백엔드 복사용 CRUD 뼈대

새 업무 API(마스터 한 개의 목록·단건·등록·수정)를 이 뼈대를 복사해 시작한다. 규칙은 [`docs/api-guide.md`](../../docs/api-guide.md),
같은 패턴의 실제 구현은 공통코드 관리 API(`common` `kr.co.miws.common.code`, `office-app` `kr.co.miws.office.code`)다.
파일은 `.tmpl`이라 빌드에 포함되지 않는다.

## 1. 자리표시 값 정하기

예시는 ERP 항목(`tb_erp_item_m`) 기준이다. 이름은 [`db-naming-guide.md`](../../docs/db-naming-guide.md) 단어 사전·접미 규칙을 따른다.

| 자리표시 | 뜻 | 예시 |
|----------|----|------|
| `__module__` | 테이블 접두 모듈: `cm`→`common`, `gw`→`groupware`, `erp`→`erp` | `erp` |
| `__feature__` | 기능 패키지(소문자, 단어 사전 단어) | `item` |
| `__Feature__` | 서비스·컨트롤러·DTO·테스트 이름 앞부분 | `Item` |
| `__Entity__` | 엔티티 클래스(시스템 + 정보) | `ErpItem` |
| `__table__` | 테이블 | `tb_erp_item_m` |
| `__tableAbbr__` | 제약 이름용 테이블약어(`tb_`·성격 접미 제외) | `erp_item` |
| `__TARGET_TP__` | 감사 대상 유형(`tb_` 뺀 대문자) | `ERP_ITEM_M` |
| `__key_col__` / `__keyField__` / `__KeyField__` | 업무 키 컬럼 / JSON·필드 / 첫 글자 대문자 | `item_cd` / `itemCd` / `ItemCd` |
| `__name_col__` / `__nameField__` / `__NameField__` | 이름 컬럼 / 필드 / 첫 글자 대문자 | `item_nm` / `itemNm` / `ItemNm` |
| `__label__` | 화면·메시지용 한국어 이름 | `항목` |
| `__resources__` | URL 자원(복수 kebab) | `items` |
| `__MENU_CD__` | 메뉴 코드(`{SYS_CD}_{기능}`) | `ERP_ITEM` |
| `__UPPER_MENU_CD__` | 상위 메뉴 | `ERP_HOME` |
| `__SYS_CD__` | 메뉴 시스템(`SYS_CD`) | `ERP` |
| `__menu_nm__` / `__menu_uri__` | 메뉴 이름 / 화면 경로 | `항목관리` / `/erp/items` |
| `__ROLE_CD__` | 시드에서 CRUD 권한을 줄 역할 | `ADMIN` |
| `__testUser__` | 테스트에서 권한 있는 시드 사용자(역할·모듈 보유) | `admin` |
| `__deniedUser__` | 테스트에서 권한 없는 시드 사용자 | `emp01` |

## 2. 복사 위치

| 템플릿 | 복사 위치(이름 변경) |
|--------|----------------------|
| `table_V0__create.sql.tmpl` | `common/src/main/resources/db/migration/table/V{다음번호}__{설명}.sql` |
| `data_V0__menu.sql.tmpl` | `common/src/main/resources/db/migration/data/V{다음번호}__{설명}.sql` |
| `__Entity__.java.tmpl`, `__Entity__Repository.java.tmpl`, `__Feature__Service.java.tmpl` | `{module}/src/main/java/kr/co/miws/{module}/{feature}/` |
| `__Feature__Controller.java.tmpl`, `__Feature__Dtos.java.tmpl` | `office-app/src/main/java/kr/co/miws/office/{feature}/` |
| `__Feature__ApiTest.java.tmpl` | `office-app/src/test/java/kr/co/miws/office/{feature}/` |

## 3. 순서

1. 위 표대로 복사하고 파일 이름의 `__Entity__`·`__Feature__`를 바꾼다(`.tmpl` 제거).
2. 복사한 파일에서 자리표시를 모두 바꾼다(IntelliJ: 대상 폴더 선택 → Replace in Path, **대소문자 구분** 켜기).
   `grep -rn "__[A-Za-z_]*__" {복사한 폴더}`로 남은 자리표시가 없는지 확인한다.
3. `office-app` `permission/Menus.java`에 메뉴 코드 상수를 추가한다.
4. `TODO` 주석 자리에 업무 컬럼·검색 조건·필드를 같은 형태로 늘린다(엔티티 `update`는 바뀐 컬럼 이름을 돌려준다).
5. 계약 `docs/api/office-{feature}.openapi.yaml`을 `office-code.openapi.yaml`을 본떠 쓰고 화면 담당과 맞춘다.
6. `./gradlew build`로 컴파일·테스트를 확인한다(`ApiPermissionDeclarationTest`가 권한 선언 누락을 잡는다).
7. `decisions.md`·`handoff.md`를 갱신한다.

## 뼈대가 다루지 않는 것

- 마스터에 딸린 상세(`_d`) 목록: 공통코드 상세(`/api/code-groups/{groupCd}/codes`, `ListResponse`)를 본뜬다.
- 채번 키(`_no`): 업무 키를 입력받지 않고 `tb_cm_numbering_m`으로 발급한다(db-naming-guide 9장, `InquiryNoGenerator` 참고).
- 상태 흐름(`_sts`) 행위 API, 데이터 범위(부서 등) 권한: 미확정.
