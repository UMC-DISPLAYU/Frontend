// 화면을 손가락으로 끌어 옆 화면으로 넘기는 제스처(쓸어 뒤로가기 · 냅바 탭 넘기기)가 함께 쓰는 판정과 본문 이동

// iOS Safari · Android는 화면 양 끝 스와이프를 기본 뒤로 · 앞으로 가기로 쓴다. 겹치면 두 번 이동하므로 비워 둔다
export const NATIVE_EDGE_WIDTH = 24;
// 이만큼 움직인 뒤에 가로 · 세로를 판단한다. 그 전에 정하면 살짝 비스듬한 스크롤도 스와이프로 잡힌다
const DIRECTION_LOCK_DISTANCE = 10;
const COMMIT_RATIO = 0.35;
const FLICK_VELOCITY = 0.5; // px/ms
export const SETTLE_MS = 300;
// 이동이 막히거나 늦어져도 본문이 화면 밖에 남지 않게 되돌린다
export const NAVIGATION_FALLBACK_MS = 1000;

export type Point = { x: number; y: number };

/** 방향을 정할 만큼 움직였으면 가로 스와이프인지 돌려준다. 아직 덜 움직였으면 null */
export function lockSwipeDirection(start: Point, current: Point) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  if (Math.hypot(dx, dy) < DIRECTION_LOCK_DISTANCE) return null;
  return Math.abs(dy) < Math.abs(dx);
}

/**
 * 손을 뗀 위치 · 속도로 넘길지 정한다. offset · velocity 는 넘기는 방향이 양수다.
 * 반대로 되돌리다 놓으면(속도 0 미만) 취소된다
 */
export function shouldCommitSwipe(offset: number, velocity: number, width: number) {
  if (velocity < 0) return false;
  return offset >= width * COMMIT_RATIO || (velocity >= FLICK_VELOCITY && offset > 0);
}

function isInHorizontalScroller(target: EventTarget | null) {
  for (let el = target instanceof Element ? target : null; el; el = el.parentElement) {
    const { overflowX } = getComputedStyle(el);
    if ((overflowX === 'auto' || overflowX === 'scroll') && el.scrollWidth > el.clientWidth) {
      return true;
    }
  }
  return false;
}

/** 화면 스와이프를 시작할 수 있는 터치면 시작점을, 아니면 null 을 돌려준다 */
export function getSwipeStart(event: TouchEvent): Point | null {
  const touch = event.touches[0];
  if (
    event.touches.length !== 1 ||
    touch.clientX < NATIVE_EDGE_WIDTH ||
    touch.clientX > window.innerWidth - NATIVE_EDGE_WIDTH ||
    // 열린 오버레이 · 바텀시트(aria-modal), <dialog> 모달(로그인 유도 등), 탐색 필터 메뉴(role="menu").
    // 첫 진입 스플래시가 떠 있는 동안(html.sp-pre, index.html)은 시작하지 않는다. 끄는 도중 걷히면
    // 터치 대상이 DOM 에서 빠져 이후 터치 이벤트가 오지 않는다. #du-splash 는 안 띄울 때도 남아 있어 기준으로 못 쓴다
    document.querySelector('[aria-modal="true"], dialog[open], [role="menu"], html.sp-pre') ||
    isInHorizontalScroller(event.target)
  ) {
    return null;
  }
  return { x: touch.clientX, y: touch.clientY };
}

/**
 * 본문(#root)을 가로로 옮긴다. transform 은 fixed 자식(하단 버튼 바 · 냅바)의 기준을 바꿔 화면 밖으로 튀게 하므로
 * relative + left 로 옮긴다. fixed 요소는 제자리에 남고 본문만 움직인다
 */
export function movePage(offset: number, animate: boolean) {
  const page = document.getElementById('root');
  if (!page) return;
  page.style.position = 'relative';
  page.style.left = `${offset}px`;
  // 뒤에 까는 화면(z 0)보다 위에 두고, 배경이 비치지 않게 칠한다
  page.style.zIndex = '1';
  page.style.backgroundColor = 'var(--semantic-color-bg-primary-white)';
  page.style.transition = animate ? `left ${SETTLE_MS}ms var(--ease-standard)` : '';
  // html 의 clip 은 뷰포트로 넘어가 모바일에서 레이아웃 뷰포트가 밀린 만큼 넓어진다(fixed 요소 폭도 같이 커짐).
  // body 에도 걸어 밀려난 본문을 body 안에서 잘라 낸다
  document.documentElement.style.overflowX = 'clip';
  document.body.style.overflowX = 'clip';
}

export function resetPagePosition() {
  const page = document.getElementById('root');
  if (page) {
    page.style.position = '';
    page.style.left = '';
    page.style.zIndex = '';
    page.style.backgroundColor = '';
    page.style.transition = '';
  }
  document.documentElement.style.overflowX = '';
  document.body.style.overflowX = '';
}

/**
 * 스와이프로 도착한 화면의 목록 등장 애니메이션을 끝난 상태로 둔다. 다시 재생되면 끌려 나온 화면에서
 * 카드가 사라졌다 올라오는 것처럼 튄다. 이동을 그린 뒤 · 첫 페인트 전(rAF)에 처리한다
 */
export function skipEnterAnimations() {
  requestAnimationFrame(() => {
    document.querySelectorAll('#root .animate-rise').forEach((el) => {
      el.getAnimations().forEach((animation) => animation.finish());
    });
  });
}
