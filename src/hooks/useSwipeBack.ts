import { useEffect, useLayoutEffect, useRef } from 'react';

import { useLocation } from 'react-router-dom';

import { useFlowBack } from '@/hooks/useFlowBack';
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
import { hideUnderlay, showUnderlay } from '@/utils/swipeBackUnderlay';

function resetPage() {
  resetPagePosition();
  hideUnderlay();
}

/**
 * 뒤로가기 버튼이 없는 화면에서 터치 화면을 오른쪽으로 쓸면 본문이 손가락을 따라오고,
 * 충분히 쓸고 놓으면 이전 화면으로(onBack 을 주면 그 동작으로), 덜 쓸고 놓으면 제자리로 돌아간다.
 */
export function useSwipeBack(onBack?: () => void) {
  const flowBack = useFlowBack();
  const goBack = onBack ?? flowBack;
  const { key } = useLocation();

  const swipedBackRef = useRef(false);

  // 이전 화면이 그려진 뒤에 본문을 제자리로 돌린다. 이동 직후 되돌리면 떠나는 화면이 잠깐 다시 보인다
  useLayoutEffect(
    () => () => {
      if (swipedBackRef.current) skipEnterAnimations();
      swipedBackRef.current = false;
      resetPage();
    },
    [key],
  );

  useEffect(() => {
    let start: Point | null = null;
    let dragging = false;
    let settling = false;
    let last = { x: 0, t: 0 };
    let velocity = 0;
    let timer: number | undefined;

    const onStart = (event: TouchEvent) => {
      dragging = false;
      start = settling ? null : getSwipeStart(event);
      if (!start) return;
      last = { x: start.x, t: event.timeStamp };
      velocity = 0;
    };

    const onMove = (event: TouchEvent) => {
      if (!start) return;
      const touch = event.touches[0];
      const current = { x: touch.clientX, y: touch.clientY };

      if (!dragging) {
        const horizontal = lockSwipeDirection(start, current);
        if (horizontal === null) return;
        if (!horizontal || current.x < start.x) {
          start = null;
          return;
        }
        dragging = true;
        // 상세 화면은 flow 밖이라 useFlowBack 이 항상 한 칸 뒤(idx - 1)로 간다
        const idx: unknown = window.history.state?.idx;
        if (typeof idx === 'number') showUnderlay(idx - 1);
      }

      // 끄는 동안 세로 스크롤이 같이 움직이지 않게 막는다
      event.preventDefault();
      const dt = event.timeStamp - last.t;
      if (dt > 0) velocity = (current.x - last.x) / dt;
      last = { x: current.x, t: event.timeStamp };
      movePage(Math.max(0, current.x - start.x), false);
    };

    const settle = (commit: boolean) => {
      settling = true;
      movePage(commit ? window.innerWidth : 0, true);
      timer = window.setTimeout(() => {
        settling = false;
        if (!commit) {
          resetPage();
          return;
        }
        swipedBackRef.current = true;
        goBack();
        timer = window.setTimeout(() => {
          swipedBackRef.current = false;
          resetPage();
        }, NAVIGATION_FALLBACK_MS);
      }, SETTLE_MS);
    };

    const onEnd = (event: TouchEvent) => {
      if (!start) return;
      const wasDragging = dragging;
      const offset = Math.max(0, event.changedTouches[0].clientX - start.x);
      start = null;
      dragging = false;
      if (wasDragging) settle(shouldCommitSwipe(offset, velocity, window.innerWidth));
    };

    const onCancel = () => {
      const wasDragging = dragging;
      start = null;
      dragging = false;
      if (wasDragging) settle(false);
    };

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
      resetPage();
    };
  }, [goBack]);
}
