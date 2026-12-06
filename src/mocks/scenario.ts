/**
 * 실패·지연 화면을 확인하기 위한 목 시나리오.
 *
 * - 페이지 URL 쿼리: `/onboarding?mock=agreements-fail` 처럼 붙인다. 여러 개는 `?mock=a&mock=b`.
 *   MSW 브라우저 핸들러는 페이지에서 실행되므로 현재 페이지 주소를 읽을 수 있다.
 * - 닉네임: 아래 MOCK_NICKNAMES 값을 입력하면 해당 응답을 돌려준다.
 * - 주소 검색: 아래 MOCK_ADDRESS_KEYWORD가 들어간 검색어를 입력하면 예시 주소를 돌려준다.
 */
export type MockScenario =
  | 'agreements-fail'
  | 'agreements-empty'
  | 'agreements-slow'
  /** 작가 인증 전 사용자: 작가 인증 안내 모달 확인용(예: `/home?mock=artist-unverified` → 전시 등록하기) */
  | 'artist-unverified'
  /** 전시 상세에서 나를 관리자 · 팀원으로 바꾼다(예: `/exhibition/101/work?mock=display-manager`) */
  | 'display-manager'
  | 'display-member'
  /** 전시 작품 목록을 비워 준다. 작품 탭이 빠지는지 확인용(예: `/display/106?mock=display-no-works` → 후기 탭만) */
  | 'display-no-works'
  /** 마이 보관함(전시 · 작품 · 작가)을 비워 준다. 빈 상태 확인용(예: `/my?mock=archive-empty`) */
  | 'archive-empty'
  /** 팀원 관리 초대 링크 조회가 원본 없는 기존 링크(409)를 준다. 토글을 껐다 켜면 새 링크로 바뀐다(예: `/exhibition/101/team?mock=invite-reissue`) */
  | 'invite-reissue'
  /** 조회 실패(500) */
  | 'invite-get-fail'
  /** 조회 지연 */
  | 'invite-slow'
  /** 토글 켜기 · 끄기 실패(500) */
  | 'invite-toggle-fail';

// Node 테스트(msw/node)에는 페이지 주소가 없다
export const hasMockScenario = (scenario: MockScenario) =>
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location?.search).getAll('mock').includes(scenario);

export const MOCK_NICKNAMES = {
  /** 중복 확인: 사용 중인 닉네임 */
  duplicate: '중복닉네임',
  /** 중복 확인: 서버 오류(500) */
  checkFail: '확인실패',
  /** 중복 확인: 2초 지연 */
  checkSlow: '느린확인',
  /** 가입: 확인 이후 다른 사람이 먼저 가입한 경우(409) */
  signupDuplicate: '가입중복',
  /** 가입: 서버 오류(500) */
  signupFail: '가입실패',
  /** 가입: 2초 지연 */
  signupSlow: '느린가입',
} as const;

/** 주소 검색(전시 등록 기본 정보): 이 단어가 들어가면 예시 주소 3개, 그 외에는 빈 결과 */
export const MOCK_ADDRESS_KEYWORD = '테스트';

export const MOCK_DELAY_MS = 2000;
