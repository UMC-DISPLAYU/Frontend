import { lazy, Suspense } from 'react';

import { createBrowserRouter, LoaderFunctionArgs, Navigate } from 'react-router-dom';

import { handleStaleChunkError } from '@/utils/staleChunkReload';
import { savePageSnapshot } from '@/utils/swipeBackUnderlay';

import { RootRedirect } from './components/auth/RootRedirect';
import { LoadingView } from './components/common';
import { NotFoundView, RouteErrorView } from './components/error-page';
import { AuthGuard } from './components/guards/AuthGuard';
import {
  ArtistPermissionGuard,
  ArtworkPermissionGuard,
  DisplayContentPermissionGuard,
  DisplayCreatePermissionGuard,
  DisplayInvitationPermissionGuard,
  DisplayPermissionGuard,
  FlowRoute,
  GuardedFlowStep,
  // 개인 작품 등록 · 수정은 진입점이 정해질 때까지 노출하지 않는다 (#463)
  // PersonalArtworkPermissionGuard,
} from './components/guards/RoutePermissionGuards';
// 배럴로 가져오면 받은 초대 시트 코드까지 첫 번들에 실린다
import { ReceivedInvitationsRedirect } from './components/invitation/ReceivedInvitationsRedirect';
import { Layout, RootLayout } from './components/layout';

const lazyPage = <T extends Record<string, unknown>>(
  importFn: () => Promise<T>,
  exportName: keyof T,
) => {
  const LazyComponent = lazy(() =>
    importFn()
      .catch(handleStaleChunkError)
      .then((mod) => ({
        default: mod[exportName] as unknown as React.ComponentType,
      })),
  );

  const PageComponent = () => (
    <Suspense fallback={<LoadingView />}>
      <LazyComponent />
    </Suspense>
  );

  PageComponent.displayName = `LazyPage(${String(exportName)})`;

  return PageComponent;
};

// Lazy loaded page components
const HomePage = lazyPage(() => import('./pages/home'), 'HomePage');
const ExplorePage = lazyPage(() => import('./pages/ExplorePage'), 'ExplorePage');
const MapPage = lazyPage(() => import('./pages/MapPage'), 'MapPage');
const AuthPage = lazyPage(() => import('./pages/AuthPage'), 'AuthPage');
const DisplayDetailPage = lazyPage(
  () => import('./pages/display-detail/DisplayDetailPage'),
  'DisplayDetailPage',
);
const ArtworkDetailPage = lazyPage(() => import('./pages/ArtworkDetailPage'), 'ArtworkDetailPage');
const DisplayContentsPage = lazyPage(
  () => import('./pages/display-detail/DisplayContentsPage'),
  'DisplayContentsPage',
);
// 라운지는 당분간 노출하지 않는다 (#442)
// const LoungePage = lazyPage(() => import('./pages/LoungePage'), 'LoungePage');
// 개인 작품은 진입점이 정해질 때까지 노출하지 않는다 (#463 · #548)
// const PersonalArtworkDetailPage = lazyPage(
//   () => import('./pages/PersonalArtworkDetailPage'),
//   'PersonalArtworkDetailPage',
// );
// 라운지는 당분간 노출하지 않는다 (#442)
// const LoungeBoardPage = lazyPage(() => import('./pages/LoungeBoardPage'), 'LoungeBoardPage');
// const LoungeBoardDetailPage = lazyPage(
//   () => import('./pages/LoungeBoardDetailPage'),
//   'LoungeBoardDetailPage',
// );
const PolicyPage = lazyPage(() => import('./pages/PolicyPage'), 'PolicyPage');
const MyPage = lazyPage(() => import('./pages/MyPage'), 'MyPage');
const InvitationJoinCompletePage = lazyPage(
  () => import('./pages/InvitationJoinCompletePage'),
  'InvitationJoinCompletePage',
);
const ArtistVerifyPage = lazyPage(() => import('./pages/artist-verification'), 'ArtistVerifyPage');
const EditArtistProfilePage = lazyPage(
  () => import('./pages/artist-verification'),
  'EditArtistProfilePage',
);
const DisplayManagementPage = lazyPage(
  () => import('./pages/DisplayManagementPage'),
  'DisplayManagementPage',
);
const DisplayRegisterIntroPage = lazyPage(
  () => import('./pages/DisplayRegisterIntroPage'),
  'DisplayRegisterIntroPage',
);
const DisplayRegisterBasicPage = lazyPage(
  () => import('./pages/DisplayRegisterBasicPage'),
  'DisplayRegisterBasicPage',
);
const DisplayRegisterArtistPage = lazyPage(
  () => import('./pages/DisplayRegisterArtistPage'),
  'DisplayRegisterArtistPage',
);
const DisplayRegisterCompletePage = lazyPage(
  () => import('./pages/DisplayRegisterCompletePage'),
  'DisplayRegisterCompletePage',
);
const ExhibitionRegisterDraftRoute = lazyPage(
  () => import('./pages/exhibition-register/ExhibitionRegisterDraftRoute'),
  'ExhibitionRegisterDraftRoute',
);
const DisplayHubPage = lazyPage(() => import('./pages/DisplayHubPage'), 'DisplayHubPage');
const DisplayHubRequestedPage = lazyPage(
  () => import('./pages/DisplayHubRequestedPage'),
  'DisplayHubRequestedPage',
);
// 라운지는 당분간 노출하지 않는다 (#442)
// const ExhibitionReviewWritePage = lazyPage(
//   () => import('./pages/ExhibitionReviewWritePage'),
//   'ExhibitionReviewWritePage',
// );
const ExhibitionWorkPage = lazyPage(
  () => import('./pages/ExhibitionWorkPage'),
  'ExhibitionWorkPage',
);
const DisplayContentsManagePage = lazyPage(
  () => import('./pages/DisplayContentsManagePage'),
  'DisplayContentsManagePage',
);
const DisplayPreviewPage = lazyPage(
  () => import('./pages/exhibition-preview'),
  'DisplayPreviewPage',
);
const ArtworkPreviewPage = lazyPage(
  () => import('./pages/exhibition-preview'),
  'ArtworkPreviewPage',
);
const ContentsPreviewPage = lazyPage(
  () => import('./pages/exhibition-preview'),
  'ContentsPreviewPage',
);
const ArtworksManagePage = lazyPage(
  () => import('./pages/ArtworksManagePage'),
  'ArtworksManagePage',
);
const ArtworkRegisterPage = lazyPage(
  () => import('./pages/artwork-register'),
  'ArtworkRegisterPage',
);
const SectionCreatePage = lazyPage(() => import('./pages/SectionCreatePage'), 'SectionCreatePage');
const InteriorPhotosPage = lazyPage(
  () => import('./pages/InteriorPhotosPage'),
  'InteriorPhotosPage',
);
const TeamManage = lazyPage(() => import('./pages/TeamManagePage'), 'TeamManage');
const TeamDelegatedPage = lazyPage(() => import('./pages/TeamDelegatedPage'), 'TeamDelegatedPage');
const SettingPage = lazyPage(() => import('./pages/Settingpage'), 'SettingPage');
const EditBasicInfoPage = lazyPage(() => import('./pages/EditBasicInfoPage'), 'EditBasicInfoPage');
// 개인 작품 등록 · 수정은 진입점이 정해질 때까지 노출하지 않는다 (#463)
// const PersonalArtworkRegisterPage = lazyPage(
//   () => import('./pages/personal-artworks-register'),
//   'PersonalArtworkRegisterPage',
// );
const MyReviewPage = lazyPage(() => import('./pages/MyReviewPage'), 'MyReviewPage');
// 라운지는 당분간 노출하지 않는다 (#442)
// const MyActivityPage = lazyPage(() => import('./pages/MyActivityPage'), 'MyActivityPage');
const NewOnboardingPage = lazyPage(() => import('./pages/onboarding'), 'NewOnboardingPage');
const BrandPage = lazyPage(() => import('./pages/BrandPage'), 'BrandPage');
const DisplayInvitationLinkPage = lazyPage(
  () => import('./pages/DisplayInvitationLinkPage'),
  'DisplayInvitationLinkPage',
);

const validateNumericId =
  (paramName: string) =>
  ({ params }: LoaderFunctionArgs) => {
    const idNum = Number(params[paramName]);
    if (!Number.isFinite(idNum) || idNum <= 0) {
      throw new Response('Not Found', { status: 404 });
    }
    return null;
  };

// 냅바 탭 사이를 밀 때 옆 탭을 미리 그리는 데도 쓴다. 라우트와 같은 lazy 컴포넌트라 이동하면 바로 그려진다
const NAVBAR_TAB_PAGES = {
  '/home': <HomePage />,
  '/search': <ExplorePage />,
  '/my': <MyPage />,
};

export const router = createBrowserRouter([
  {
    // 모든 라우트 공통(스크롤 복원 · 토스트 · 오버레이 기록 정리 · 키보드 추적). 냅바 · 푸터는 Layout 이 맡는다
    element: <RootLayout />,
    errorElement: <RouteErrorView />,
    children: [
      {
        path: '/',
        element: <Layout navbarTabPages={NAVBAR_TAB_PAGES} />,
        // 잘못된 id(loader 404) · 렌더 중 오류가 모두 여기로 올라온다. RootLayout(토스트 · 스크롤 복원)은 남긴다
        errorElement: <RouteErrorView />,
        children: [
          // 🔓 공개 라우트 (비로그인 게스트 접근 가능)
          { index: true, element: <RootRedirect /> },
          { path: 'home', element: <HomePage /> },
          { path: 'search', element: <ExplorePage /> },
          {
            path: 'artist/:userId',
            loader: validateNumericId('userId'),
            element: <AuthPage />,
          },
          {
            path: 'display/:id',
            loader: validateNumericId('id'),
            element: <DisplayDetailPage />,
          },
          {
            path: 'artwork/:artworkId',
            loader: validateNumericId('artworkId'),
            element: <ArtworkDetailPage />,
          },
          {
            path: 'display/:id/contents',
            loader: validateNumericId('id'),
            element: <DisplayContentsPage />,
          },
          // 라운지는 당분간 노출하지 않는다 (#442)
          // { path: 'lounge', element: <LoungePage /> },
          // 개인 작품은 진입점이 정해질 때까지 노출하지 않는다 (#463 · #548)
          // {
          //   path: 'personal-artworks/:personalArtworkId',
          //   loader: validateNumericId('personalArtworkId'),
          //   element: <PersonalArtworkDetailPage />,
          // },
          // 라운지는 당분간 노출하지 않는다 (#442)
          // { path: 'lounge/:category', element: <LoungeBoardPage /> },
          // {
          //   path: 'lounge/:category/:id',
          //   loader: validateNumericId('id'),
          //   element: <LoungeBoardDetailPage />,
          //   handle: { hideNavbar: true },
          // },

          // 🔒 보호된 라우트 (인증 필요 - AuthGuard Layout 적용)
          {
            element: <AuthGuard />,
            children: [
              { path: 'my', element: <MyPage /> },
              { path: 'my/invitations/complete', element: <InvitationJoinCompletePage /> },
              // 토큰 조회가 로그인 필요라, 비로그인이면 로그인 모달을 띄우고 로그인 후 이 링크로 돌아온다
              { path: 'display/invitation/:token', element: <DisplayInvitationLinkPage /> },
              { path: 'artist-verification', element: <ArtistVerifyPage /> },

              // 내 전시 관리 목록
              {
                path: 'display-management',
                element: <DisplayManagementPage />,
              },
              {
                path: 'my/exhibitions',
                element: <Navigate to="/display-management" replace />,
              },

              // 1. 전시 등록 플로우
              {
                element: (
                  <FlowRoute captureEntryHistoryIndex initialFlow="exhibition-register">
                    <DisplayCreatePermissionGuard>
                      <ExhibitionRegisterDraftRoute />
                    </DisplayCreatePermissionGuard>
                  </FlowRoute>
                ),
                children: [
                  {
                    path: 'exhibition/register',
                    element: (
                      <GuardedFlowStep
                        required={[]}
                        fallback="/exhibition/register"
                        complete="start"
                      >
                        <DisplayRegisterIntroPage />
                      </GuardedFlowStep>
                    ),
                  },
                  {
                    path: 'exhibition/register/basic',
                    element: (
                      <GuardedFlowStep
                        required={['start']}
                        fallback="/exhibition/register"
                        complete="basic"
                      >
                        <DisplayRegisterBasicPage />
                      </GuardedFlowStep>
                    ),
                  },
                  {
                    path: 'exhibition/register/artist',
                    element: (
                      <GuardedFlowStep
                        required={['basic']}
                        fallback="/exhibition/register/basic"
                        complete="artist"
                      >
                        <DisplayRegisterArtistPage />
                      </GuardedFlowStep>
                    ),
                  },
                ],
              },

              // 2. 특정 전시 관리 플로우 (ID 발급 후)
              {
                path: 'exhibition/:displayId',
                loader: validateNumericId('displayId'),
                element: (
                  <FlowRoute initialFlow="exhibition-edit">
                    <ExhibitionRegisterDraftRoute />
                  </FlowRoute>
                ),
                children: [
                  {
                    path: 'manage',
                    element: (
                      <DisplayPermissionGuard action="edit">
                        <DisplayHubPage />
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'created',
                    element: (
                      <DisplayPermissionGuard action="edit">
                        <DisplayRegisterCompletePage />
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'manage/requested',
                    element: (
                      <DisplayPermissionGuard action="edit">
                        <DisplayHubRequestedPage />
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'work',
                    element: (
                      <DisplayPermissionGuard action="view">
                        <ExhibitionWorkPage />
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'edit',
                    element: (
                      <DisplayPermissionGuard action="edit">
                        <GuardedFlowStep required={[]} fallback="../edit" complete="edit-start">
                          <DisplayRegisterIntroPage />
                        </GuardedFlowStep>
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'edit/basic',
                    element: (
                      <DisplayPermissionGuard action="edit">
                        <GuardedFlowStep
                          required={['edit-start']}
                          fallback="../edit"
                          complete="edit-basic"
                        >
                          <DisplayRegisterBasicPage />
                        </GuardedFlowStep>
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'team',
                    element: (
                      // 팀원 관리는 대표자만 들어오고, 관리자 · 팀원은 전시 작업으로 보낸다(프로토타입)
                      <DisplayInvitationPermissionGuard action="create" fallback="../work">
                        <TeamManage />
                      </DisplayInvitationPermissionGuard>
                    ),
                  },
                  {
                    path: 'team/delegated',
                    element: (
                      <DisplayPermissionGuard action="view">
                        <TeamDelegatedPage />
                      </DisplayPermissionGuard>
                    ),
                  },
                  // 미리보기는 공개 전 전시도 보여주므로 전시 팀원만 연다
                  {
                    path: 'preview',
                    element: (
                      <DisplayPermissionGuard action="view">
                        <DisplayPreviewPage />
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'preview/contents',
                    element: (
                      <DisplayPermissionGuard action="view">
                        <ContentsPreviewPage />
                      </DisplayPermissionGuard>
                    ),
                  },
                  {
                    path: 'contents',
                    element: (
                      <DisplayContentPermissionGuard action="view">
                        <DisplayContentsManagePage />
                      </DisplayContentPermissionGuard>
                    ),
                  },
                  // 섹션 추가(전체 화면, 프로토타입 section.html?new=1)
                  {
                    path: 'contents/new',
                    element: (
                      <DisplayContentPermissionGuard action="createCategory">
                        <SectionCreatePage />
                      </DisplayContentPermissionGuard>
                    ),
                  },
                  {
                    path: 'contents/:categoryId',
                    element: (
                      <DisplayContentPermissionGuard action="view">
                        <InteriorPhotosPage />
                      </DisplayContentPermissionGuard>
                    ),
                  },
                  {
                    path: 'artworks',
                    children: [
                      {
                        index: true,
                        element: (
                          <ArtworkPermissionGuard action="create">
                            <ArtworksManagePage />
                          </ArtworkPermissionGuard>
                        ),
                      },
                      {
                        path: 'new',
                        element: (
                          <ArtworkPermissionGuard action="create">
                            <ArtworkRegisterPage />
                          </ArtworkPermissionGuard>
                        ),
                      },
                      {
                        path: ':artworkId/preview',
                        loader: validateNumericId('artworkId'),
                        element: (
                          <DisplayPermissionGuard action="view">
                            <ArtworkPreviewPage />
                          </DisplayPermissionGuard>
                        ),
                      },
                      {
                        path: ':artworkId/edit',
                        loader: validateNumericId('artworkId'),
                        element: (
                          <ArtworkPermissionGuard action="edit">
                            <ArtworkRegisterPage />
                          </ArtworkPermissionGuard>
                        ),
                      },
                    ],
                  },
                ],
              },

              { path: 'setting', element: <SettingPage /> },
              { path: 'edit-basic-info', element: <EditBasicInfoPage /> },
              {
                path: 'edit-artist-profile',
                element: (
                  <ArtistPermissionGuard>
                    <EditArtistProfilePage />
                  </ArtistPermissionGuard>
                ),
              },
              // 개인 작품 등록 · 수정은 진입점이 정해질 때까지 노출하지 않는다 (#463)
              // {
              //   path: 'personal-artworks/new',
              //   element: (
              //     <PersonalArtworkPermissionGuard action="create">
              //       <PersonalArtworkRegisterPage />
              //     </PersonalArtworkPermissionGuard>
              //   ),
              // },
              // {
              //   path: 'personal-artworks/:personalArtworkId/edit',
              //   loader: validateNumericId('personalArtworkId'),
              //   element: (
              //     <PersonalArtworkPermissionGuard action="create">
              //       <PersonalArtworkRegisterPage />
              //     </PersonalArtworkPermissionGuard>
              //   ),
              // },
              // 받은 초대는 마이 화면의 시트다. 초대 링크 · 기존 설정 화면이 보내는 이 경로는 마이로 보내 시트를 연다
              { path: 'invitation-request', element: <ReceivedInvitationsRedirect /> },
              { path: 'my-review', element: <MyReviewPage /> },
              // 라운지는 당분간 노출하지 않는다 (#442)
              // { path: 'lounge/:category/post', element: <ExhibitionReviewWritePage /> },
              // { path: 'lounge/my-activity', element: <MyActivityPage /> },
              // {
              //   path: 'lounge/:category/:id/edit',
              //   element: <ExhibitionReviewWritePage />,
              //   handle: { hideNavbar: true },
              // },
            ],
          },
        ],
      },

      // 지도는 냅바 없이 화면 전체를 쓰므로 Layout 밖에 둔다
      {
        path: '/map',
        element: <MapPage />,
        errorElement: <RouteErrorView />,
      },

      // 브랜드 홍보 페이지는 프로토타입에 냅바 · 푸터가 없어 Layout 밖에 둔다
      {
        path: '/brand',
        element: <BrandPage />,
        errorElement: <RouteErrorView />,
      },

      {
        path: '/onboarding',
        element: <NewOnboardingPage />,
        errorElement: <RouteErrorView />,
      },

      // 약관 문서(?doc=service | privacy | privacy-notice | faq)는 프로토타입에 냅바 · 푸터가 없어 Layout 밖에 둔다
      {
        path: '/policy',
        element: <PolicyPage />,
        errorElement: <RouteErrorView />,
      },

      {
        path: '*',
        element: <NotFoundView />,
      },
    ],
  },
]);

// 쓸어 뒤로 갈 때(useSwipeBack) 뒤에 보일 이전 화면을 저장한다.
// subscriber 는 history 기록 직후 · 다음 화면을 그리기 전에 불리므로 이때 #root 는 아직 떠나는 화면이다
let lastLocationKey = router.state.location.key;
router.subscribe(({ historyAction, location }) => {
  if (location.key === lastLocationKey) return;
  lastLocationKey = location.key;

  const idx: unknown = window.history.state?.idx;
  if (historyAction === 'PUSH' && typeof idx === 'number') savePageSnapshot(idx - 1);
});
