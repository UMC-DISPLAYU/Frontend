import { describe, expect, it } from 'vitest';

import { getSwipeTarget, resistLockedOffset } from './navbarTabSwipe';

const tabs = [{ path: '/home' }, { path: '/search' }, { path: '/my', requiresLogin: true }];

describe('getSwipeTarget', () => {
  it('홈에서 왼쪽으로 밀면 오른쪽의 탐색이 나온다', () => {
    expect(getSwipeTarget(tabs, 0, -1, true)).toEqual({ tab: tabs[1], side: 1, locked: false });
  });

  it('탐색에서 오른쪽으로 밀면 왼쪽의 홈이 나온다', () => {
    expect(getSwipeTarget(tabs, 1, 1, true)).toEqual({ tab: tabs[0], side: -1, locked: false });
  });

  it('탐색에서 왼쪽으로 밀면 마이, 마이에서 오른쪽으로 밀면 탐색이 나온다', () => {
    expect(getSwipeTarget(tabs, 1, -1, true)?.tab).toBe(tabs[2]);
    expect(getSwipeTarget(tabs, 2, 1, true)?.tab).toBe(tabs[1]);
  });

  it('양 끝 탭에서 바깥쪽으로 밀면 옆 탭이 없다', () => {
    expect(getSwipeTarget(tabs, 0, 1, true)).toBeNull();
    expect(getSwipeTarget(tabs, 2, -1, true)).toBeNull();
  });

  it('탭 화면이 아니거나 움직이지 않았으면 고르지 않는다', () => {
    expect(getSwipeTarget(tabs, -1, -1, true)).toBeNull();
    expect(getSwipeTarget(tabs, 1, 0, true)).toBeNull();
  });

  it('로그인하지 않았으면 마이는 넘어갈 수 없는 탭이다', () => {
    expect(getSwipeTarget(tabs, 1, -1, false)).toEqual({ tab: tabs[2], side: 1, locked: true });
    expect(getSwipeTarget(tabs, 1, 1, false)?.locked).toBe(false);
  });
});

describe('resistLockedOffset', () => {
  it('끈 방향은 그대로, 거리는 손가락보다 짧다', () => {
    expect(resistLockedOffset(0)).toBe(0);
    expect(resistLockedOffset(-100)).toBeLessThan(0);
    expect(resistLockedOffset(-100)).toBeGreaterThan(-100);
    expect(resistLockedOffset(100)).toBe(-resistLockedOffset(-100));
  });

  it('멀리 끌수록 덜 늘어나고 56px 을 넘지 않는다', () => {
    const near = Math.abs(resistLockedOffset(-50));
    const far = Math.abs(resistLockedOffset(-100)) - near;
    expect(far).toBeLessThan(near);
    expect(Math.abs(resistLockedOffset(-10_000))).toBeLessThan(56);
  });
});
