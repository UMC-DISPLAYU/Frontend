import { describe, expect, it } from 'vitest';

import { getNavbarScrollHidden } from './useHideNavbarOnScroll';

describe('getNavbarScrollHidden', () => {
  it('맨 위 근처에서는 방향과 상관없이 보인다', () => {
    expect(getNavbarScrollHidden(0, 56)).toBe(false);
    expect(getNavbarScrollHidden(200, 30)).toBe(false);
  });

  it('아래로 스크롤하면 숨기고 위로 스크롤하면 보인다', () => {
    expect(getNavbarScrollHidden(100, 108)).toBe(true);
    expect(getNavbarScrollHidden(300, 292)).toBe(false);
  });

  it('8px 미만 움직임은 판단을 미룬다', () => {
    expect(getNavbarScrollHidden(100, 107)).toBeNull();
    expect(getNavbarScrollHidden(300, 293)).toBeNull();
  });
});
