import type { ReactNode } from 'react';
import { Link, matchPath, useLocation } from 'react-router-dom';

import { useLoginRequiredModal } from '@/hooks/usePermissionRequiredModal';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/utils/cn';

import {
  HomeOutlineIcon,
  HomeSolidIcon,
  SearchOutlineIcon,
  SearchSolidIcon,
  UserOutlineIcon,
  UserSelectedIcon,
} from './NavbarIcons';
import { NavbarTabPreview } from './NavbarTabPreview';
import { useNavbarTabSwipe } from './useNavbarTabSwipe';

const NAV_ITEMS = [
  {
    ActiveIcon: HomeSolidIcon,
    activeIconClassName: 'text-icon-interactive-inverse',
    Icon: HomeOutlineIcon,
    end: true,
    label: '홈',
    path: '/home',
  },
  {
    ActiveIcon: SearchSolidIcon,
    activeIconClassName: 'text-icon-interactive-inverse',
    Icon: SearchOutlineIcon,
    end: false,
    label: '탐색',
    path: '/search',
  },
  {
    ActiveIcon: UserSelectedIcon,
    activeIconClassName: 'text-icon-white',
    Icon: UserOutlineIcon,
    end: true,
    label: '마이',
    path: '/my',
    requiresLogin: true,
  },
];

const SLIDE =
  'transition-transform duration-base ease-emphasized will-change-transform group-data-swiping/navbar:transition-none';

type NavbarProps = {
  /** 아래로 스크롤하는 중이면 true. 화면 아래로 내려 숨긴다 */
  hidden?: boolean;
  /** 탭 경로별 화면. 탭 사이를 가로로 밀 때 옆 탭을 미리 그리는 데 쓴다 */
  tabPages?: Partial<Record<string, ReactNode>>;
};

export function Navbar({ hidden = false, tabPages }: NavbarProps) {
  const { pathname } = useLocation();
  const accessToken = useAuthStore((state) => state.accessToken);
  const { loginModal, openLoginModal } = useLoginRequiredModal('/my');

  const activeIndex = NAV_ITEMS.findIndex(({ end, path }) => matchPath({ end, path }, pathname));
  const { navRef, previewPath, previewRef } = useNavbarTabSwipe({
    tabs: NAV_ITEMS,
    activeIndex,
    isLoggedIn: Boolean(accessToken),
    onLoginRequired: openLoginModal,
  });
  const previewPage = previewPath ? tabPages?.[previewPath] : null;
  // 탭 스와이프 중에는 넘긴 정도(--navbar-swipe, -1 ~ 1)만큼 알약이 손가락을 따라간다
  const pillPosition = `(${activeIndex} + var(--navbar-swipe, 0))`;

  return (
    <nav
      ref={navRef}
      aria-label="하단 메뉴"
      className="group/navbar pointer-events-none fixed inset-x-0 bottom-safe-area-bottom z-50 flex justify-center"
    >
      {loginModal}
      {previewPath && previewPage && (
        <NavbarTabPreview page={previewPage} path={previewPath} previewRef={previewRef} />
      )}
      {/* nav 가 아니라 여기를 옮긴다. nav 에 translate 를 주면 안의 fixed 탭 미리보기 기준이 nav 로 바뀐다.
          키보드로 탭에 포커스하면 숨어 있어도 올라온다 */}
      <div
        className={cn(
          'pointer-events-auto relative flex h-14 w-56.5 items-center rounded-circle border border-secondary bg-primary-black p-1',
          'transition-transform duration-base ease-emphasized has-focus-visible:translate-y-0',
          hidden && 'translate-y-navbar-clearance',
        )}
      >
        {/* 선택 알약 하나를 옮긴다. 안의 채움 아이콘 줄은 반대로 같이 움직여 제자리에 머물고,
            알약이 지나가는 자리에서만 보여 선 → 채움 아이콘이 위치에 따라 바뀐다 */}
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-1 left-1 z-2 h-11.5 w-18 overflow-hidden rounded-circle bg-zinc-800',
              SLIDE,
            )}
            style={{ transform: `translateX(calc(${pillPosition} * 100%))` }}
          >
            <span
              className={cn('absolute inset-y-0 left-0 flex', SLIDE)}
              style={{
                transform: `translateX(calc(${pillPosition} * -100% / ${NAV_ITEMS.length}))`,
              }}
            >
              {NAV_ITEMS.map(({ ActiveIcon, activeIconClassName, path }) => (
                <span key={path} className="flex h-11.5 w-18 items-center justify-center">
                  <ActiveIcon className={cn('size-6', activeIconClassName)} />
                </span>
              ))}
            </span>
          </span>
        )}

        {NAV_ITEMS.map(({ Icon, label, path, requiresLogin }, index) => {
          const isActive = index === activeIndex;

          return (
            <Link
              key={path}
              aria-current={isActive ? 'page' : undefined}
              aria-label={label}
              className={cn(
                'group relative z-1 flex h-11.5 w-18 items-center justify-center rounded-circle text-icon-tertiary transition-colors duration-fast [-webkit-tap-highlight-color:transparent]',
                'focus-visible:z-3 focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-focus-inverse',
                !isActive && 'hover:text-zinc-400',
              )}
              to={path}
              onClick={(e) => {
                if (requiresLogin && !accessToken) {
                  e.preventDefault();
                  openLoginModal();
                }
              }}
            >
              <Icon className="size-6 transition-transform duration-fast ease-emphasized group-active:scale-96" />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
