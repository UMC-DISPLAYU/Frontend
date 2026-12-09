import { createPortal } from 'react-dom';

import { Link } from 'react-router-dom';

import { useBottomObstructionHeight } from '@/hooks/useVirtualKeyboard';
import { removeToast, useToastStore } from '@/stores/toastStore';
import { cn } from '@/utils/cn';

interface ToasterProps {
  /** 하단 냅바가 보이는 화면이면 true. 토스트를 냅바 위로 올린다 */
  hasNavbar: boolean;
}

/** toast() 로 띄운 토스트를 그린다. 앱에 한 번만 둔다(Layout) */
export function Toaster({ hasNavbar }: ToasterProps) {
  const current = useToastStore((state) => state.toast);
  // 하단 고정 버튼 · 바가 있으면 그 위에 띄운다(프로토타입의 하단 버튼 화면 토스트 위치).
  // 고정 바도 bottom-keyboard-inset 기준이라 키보드가 열려도 같은 간격을 유지한다
  const bottomObstructionHeight = useBottomObstructionHeight();

  // 알림 영역(aria-live)은 문구가 바뀌기 전부터 있어야 스크린리더가 읽으므로 항상 그려 둔다
  return createPortal(
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-keyboard-inset z-80"
    >
      <div
        className={cn(
          // 냅바가 스크롤로 숨고 나타날 때 같이 움직인다
          'flex justify-center px-gutter transition-[padding] duration-base ease-emphasized',
          bottomObstructionHeight === 0 &&
            (hasNavbar ? 'pb-navbar-clearance' : 'pb-safe-area-bottom'),
        )}
        style={bottomObstructionHeight > 0 ? { paddingBottom: bottomObstructionHeight } : undefined}
      >
        {current && (
          <p
            key={current.id}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && current.isClosing) {
                removeToast(current.id);
              }
            }}
            className={cn(
              'mb-3 w-max max-w-110 rounded-8 bg-primary-black px-4.5 py-3.5 typography-body-lg-medium break-keep text-interactive-inverse',
              current.action && 'pointer-events-auto',
              current.isClosing ? 'animate-toast-out' : 'animate-toast-in',
            )}
          >
            {current.message}
            {current.action && (
              <>
                {' · '}
                <Link
                  to={current.action.to}
                  className="rounded-4 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-focus-inverse"
                >
                  {current.action.label}
                </Link>
              </>
            )}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
