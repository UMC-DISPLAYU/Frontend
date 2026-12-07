import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useLocation, useNavigate } from 'react-router-dom';

import {
  getSwipeStart,
  lockSwipeDirection,
  movePage,
  NAVIGATION_FALLBACK_MS,
  type Point,
  resetPagePosition,
  SETTLE_MS,
  shouldCommitSwipe,
  skipEnterAnimations,
} from '@/utils/pageSwipe';

import { getSwipeTarget, resistLockedOffset, type SwipeTab } from './navbarTabSwipe';

type Side = 1 | -1;
type Gesture = { side: Side; path: string; locked: boolean };

// 냅바 선택 알약이 손가락을 따라가도록 넘긴 정도(-1 ~ 1)를 알린다. 끄는 동안에는 알약 트랜지션을 끈다
function placeNavbar(nav: HTMLElement | null, progress: number, dragging: boolean) {
  nav?.style.setProperty('--navbar-swipe', String(progress));
  nav?.toggleAttribute('data-swiping', dragging);
}

function resetNavbar(nav: HTMLElement | null) {
  nav?.style.removeProperty('--navbar-swipe');
  nav?.removeAttribute('data-swiping');
}

// 옆 탭 층은 transform 으로 옮긴다. 그래야 그 안의 fixed 요소도 함께 끌려 나온다
function placePreview(el: HTMLElement | null, side: Side, offset: number, animate: boolean) {
  if (!el) return;
  el.style.transform = `translateX(calc(${side * 100}% + ${offset}px))`;
  el.style.transition = animate ? `transform ${SETTLE_MS}ms var(--ease-standard)` : '';
}

type Options = {
  tabs: readonly SwipeTab[];
  activeIndex: number;
  isLoggedIn: boolean;
  /** 로그인이 필요한 탭 쪽으로 충분히 밀고 놓았을 때 */
  onLoginRequired: () => void;
};

/**
 * 냅바 탭 화면을 가로로 밀면 본문과 함께 옆 탭 화면이 손가락을 따라 끌려 나오고,
 * 충분히 밀거나 튕기고 놓으면 그 탭으로 이동(push)한다. 덜 밀고 놓으면 제자리로 돌아온다.
 */
export function useNavbarTabSwipe(options: Options) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [preview, setPreview] = useState<{ from: string; path: string } | null>(null);

  const navRef = useRef<HTMLElement>(null);
  const previewElRef = useRef<HTMLDivElement | null>(null);
  const placementRef = useRef<{ side: Side; offset: number }>({ side: 1, offset: 0 });
  const swipedRef = useRef(false);
  // 터치 리스너는 한 번만 달고 최신 값은 여기서 읽는다. 다시 달면 끌던 제스처가 끊긴다
  const latestRef = useRef({ ...options, navigate, pathname });
  useLayoutEffect(() => {
    latestRef.current = { ...options, navigate, pathname };
  });

  // 옆 탭 화면이 처음 그려질 때 이미 끌린 자리에 놓는다
  const previewRef = useCallback((el: HTMLDivElement | null) => {
    previewElRef.current = el;
    if (!el) return;
    el.inert = true;
    const { side, offset } = placementRef.current;
    placePreview(el, side, offset, false);
  }, []);

  // 도착한 탭을 그리는 커밋에서(첫 페인트 전) 본문 · 알약을 제자리로 돌린다.
  // 옆 탭 층은 같은 렌더에서 pathname 이 바뀌며 빠진다(previewPath). 상태도 비워야
  // 냅바로 출발한 탭에 돌아왔을 때 남은 층이 화면을 덮지 않는다
  useLayoutEffect(() => {
    const nav = navRef.current;
    return () => {
      if (!swipedRef.current) return;
      swipedRef.current = false;
      skipEnterAnimations();
      resetPagePosition();
      resetNavbar(nav);
      setPreview(null);
    };
  }, [pathname]);

  useEffect(() => {
    const nav = navRef.current;
    let start: Point | null = null;
    let gesture: Gesture | null = null;
    let settling = false;
    let last = { x: 0, t: 0 };
    let velocity = 0;
    // 옆 탭 쪽으로 손가락이 끈 거리(px). 넘길지는 저항을 걸기 전의 이 값으로 정한다
    let dragged = 0;
    let timer: number | undefined;

    const place = (side: Side, offset: number, animate: boolean) => {
      placementRef.current = { side, offset };
      movePage(offset, animate);
      placePreview(previewElRef.current, side, offset, animate);
      placeNavbar(nav, -offset / window.innerWidth, !animate);
    };

    const reset = () => {
      resetPagePosition();
      resetNavbar(nav);
      setPreview(null);
    };

    const release = (commit: boolean) => {
      const current = gesture;
      gesture = null;
      start = null;
      if (!current) return;

      const { side, path, locked } = current;
      const goes = commit && !locked;
      settling = true;
      place(side, goes ? -side * window.innerWidth : 0, true);
      timer = window.setTimeout(() => {
        settling = false;
        if (!goes) {
          reset();
          // 모달의 스크롤 잠금(html overflow)은 본문 이동 스타일(overflowX)을 걷어 낸 뒤에 건다
          if (commit) latestRef.current.onLoginRequired();
          return;
        }
        swipedRef.current = true;
        latestRef.current.navigate(path);
        timer = window.setTimeout(() => {
          if (!swipedRef.current) return;
          swipedRef.current = false;
          reset();
        }, NAVIGATION_FALLBACK_MS);
      }, SETTLE_MS);
    };

    const onStart = (event: TouchEvent) => {
      // 끄는 중에 두 번째 손가락이 닿으면 놓아 준다
      if (gesture) {
        release(false);
        return;
      }
      start = settling ? null : getSwipeStart(event);
      if (!start) return;
      last = { x: start.x, t: event.timeStamp };
      velocity = 0;
    };

    const onMove = (event: TouchEvent) => {
      if (!start) return;
      // 두 손가락(탐색 목록 보기 전환 · 확대)은 건드리지 않는다
      if (event.touches.length > 1) {
        release(false);
        start = null;
        return;
      }
      const touch = event.touches[0];
      const current = { x: touch.clientX, y: touch.clientY };
      const dx = current.x - start.x;

      if (!gesture) {
        const horizontal = lockSwipeDirection(start, current);
        if (horizontal === null) return;
        const { tabs, activeIndex, isLoggedIn, pathname: from } = latestRef.current;
        const target = horizontal ? getSwipeTarget(tabs, activeIndex, dx, isLoggedIn) : null;
        if (!target) {
          start = null;
          return;
        }
        gesture = { side: target.side, path: target.tab.path, locked: target.locked };
        if (!target.locked) setPreview({ from, path: target.tab.path });
      }

      // 끄는 동안 세로 스크롤이 같이 움직이지 않게 막는다
      event.preventDefault();
      const dt = event.timeStamp - last.t;
      if (dt > 0) velocity = (current.x - last.x) / dt;
      last = { x: current.x, t: event.timeStamp };
      dragged = gesture.side === 1 ? Math.min(0, dx) : Math.max(0, dx);
      place(gesture.side, gesture.locked ? resistLockedOffset(dragged) : dragged, false);
    };

    const onEnd = () => {
      if (!gesture) {
        start = null;
        return;
      }
      const { side } = gesture;
      release(shouldCommitSwipe(-side * dragged, -side * velocity, window.innerWidth));
    };

    const onCancel = () => release(false);

    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd, { passive: true });
    document.addEventListener('touchcancel', onCancel, { passive: true });
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onCancel);
      window.clearTimeout(timer);
      if (gesture || settling) {
        resetPagePosition();
        resetNavbar(nav);
      }
    };
  }, []);

  return {
    navRef,
    previewRef,
    // 탭을 옮기면 같은 렌더에서 빠지도록 출발한 탭 기준으로만 그린다
    previewPath: preview?.from === pathname ? preview.path : null,
  };
}
