import { createPortal } from 'react-dom';

import type { ReactNode, Ref } from 'react';
import { Route, Routes } from 'react-router-dom';

type NavbarTabPreviewProps = {
  path: string;
  page: ReactNode;
  previewRef: Ref<HTMLDivElement>;
};

/**
 * 탭 스와이프 때 손가락을 따라 끌려 나오는 옆 탭 화면. 본문(#root, z 1) 뒤에 깔린다.
 * 그 탭의 주소로 그려, 주소 쿼리를 읽는 화면이 지금 탭의 쿼리를 읽지 않게 한다.
 * 냅바 탭 이동은 맨 위로 가므로 스크롤 맨 위 모습을 보인다.
 */
export function NavbarTabPreview({ path, page, previewRef }: NavbarTabPreviewProps) {
  return createPortal(
    <div
      ref={previewRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-primary-white"
    >
      {/* Layout 과 같은 틀 */}
      <div className="flex min-h-dvh flex-col justify-between">
        <main className="flex-1 pb-navbar-clearance">
          <Routes location={path}>
            <Route path="*" element={page} />
          </Routes>
        </main>
      </div>
    </div>,
    document.body,
  );
}
