export type SwipeTab = { path: string; requiresLogin?: boolean };

// 로그인이 필요한 탭 쪽으로는 화면을 미리 보일 수 없어, 저항감 있게 이만큼까지만 끌린다
const LOCKED_MAX_OFFSET = 56;

/**
 * 손가락이 움직인 가로 거리(dx)로 옆 탭을 고른다. 왼쪽으로 밀면(dx < 0) 다음 탭, 오른쪽으로 밀면 이전 탭.
 * side 는 옆 탭이 놓인 쪽(1 오른쪽 · -1 왼쪽), locked 는 로그인이 필요해 넘어갈 수 없는 탭이다
 */
export function getSwipeTarget<T extends SwipeTab>(
  tabs: readonly T[],
  activeIndex: number,
  dx: number,
  isLoggedIn: boolean,
) {
  if (activeIndex < 0 || dx === 0) return null;
  const side = dx < 0 ? 1 : -1;
  const tab = tabs[activeIndex + side];
  if (!tab) return null;
  return { tab, side, locked: Boolean(tab.requiresLogin) && !isLoggedIn } as const;
}

/** 넘어갈 수 없는 탭 쪽으로 끌 때 손가락보다 덜, 점점 무겁게 따라오게 한다 */
export function resistLockedOffset(offset: number) {
  const distance = Math.abs(offset);
  return (Math.sign(offset) * LOCKED_MAX_OFFSET * distance) / (distance + LOCKED_MAX_OFFSET * 2);
}
