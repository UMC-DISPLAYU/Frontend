import { describe, expect, it } from 'vitest';

import { lockSwipeDirection, shouldCommitSwipe } from './pageSwipe';

const start = { x: 100, y: 300 };

describe('lockSwipeDirection', () => {
  it('10px 미만으로 움직이면 아직 정하지 않는다', () => {
    expect(lockSwipeDirection(start, { x: 109, y: 300 })).toBeNull();
    expect(lockSwipeDirection(start, { x: 106, y: 307 })).toBeNull();
  });

  it('왼쪽 · 오른쪽 모두 가로 이동이 더 크면 가로 스와이프다', () => {
    expect(lockSwipeDirection(start, { x: 110, y: 300 })).toBe(true);
    expect(lockSwipeDirection(start, { x: 90, y: 300 })).toBe(true);
  });

  it('세로 이동이 가로 이동 이상이면 스크롤로 본다', () => {
    expect(lockSwipeDirection(start, { x: 110, y: 309 })).toBe(true);
    expect(lockSwipeDirection(start, { x: 110, y: 310 })).toBe(false);
    expect(lockSwipeDirection(start, { x: 90, y: 290 })).toBe(false);
  });
});

describe('shouldCommitSwipe', () => {
  const width = 400;

  it('화면 폭의 35% 이상 끌고 놓으면 넘긴다', () => {
    expect(shouldCommitSwipe(140, 0, width)).toBe(true);
    expect(shouldCommitSwipe(139, 0, width)).toBe(false);
  });

  it('조금만 끌었어도 빠르게 튕기면 넘긴다', () => {
    expect(shouldCommitSwipe(30, 0.5, width)).toBe(true);
    expect(shouldCommitSwipe(30, 0.49, width)).toBe(false);
  });

  it('많이 끌었어도 반대로 되돌리다 놓으면 취소한다', () => {
    expect(shouldCommitSwipe(300, -0.1, width)).toBe(false);
  });

  it('제자리로 되돌려 놓으면 취소한다', () => {
    expect(shouldCommitSwipe(0, 0.8, width)).toBe(false);
  });
});
