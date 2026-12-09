import { useEffect, useState } from 'react';

import { useLocation } from 'react-router-dom';

// 이 높이 안에서는 항상 보인다. 맨 위 iOS 바운스로 깜빡이지 않게 한다
const ALWAYS_SHOW_TOP = 56;
// 이보다 작은 움직임은 무시해 손 떨림에 냅바가 들썩이지 않게 한다
const MIN_SCROLL_DELTA = 8;

/** 마지막 판단 위치(lastY)에서 y 로 스크롤했을 때 냅바를 숨길지. 판단을 미루면 null */
export function getNavbarScrollHidden(lastY: number, y: number): boolean | null {
  if (y <= ALWAYS_SHOW_TOP) return false;
  const delta = y - lastY;
  if (Math.abs(delta) < MIN_SCROLL_DELTA) return null;
  return delta > 0;
}

/** 아래로 스크롤하면 true, 위로 스크롤하면 false. 페이지를 옮기면 다시 false 에서 시작한다 */
export function useHideNavbarOnScroll() {
  const { pathname } = useLocation();
  // 숨긴 페이지를 기억해, 주소가 바뀌면 effect 없이 바로 보이게 한다
  const [hiddenPath, setHiddenPath] = useState<string | null>(null);

  useEffect(() => {
    // ScrollRestoration 이 위치를 맞춘 뒤라 복원한 위치에서 시작한다
    let lastY = window.scrollY;

    const handleScroll = () => {
      // iOS 바운스로 범위를 넘은 값은 잘라, 맨 아래에서 튕길 때 냅바가 올라오지 않게 한다
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(window.scrollY, 0), maxY);
      const hidden = getNavbarScrollHidden(lastY, y);
      if (hidden === null) return;

      lastY = y;
      setHiddenPath(hidden ? pathname : null);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  return hiddenPath === pathname;
}
