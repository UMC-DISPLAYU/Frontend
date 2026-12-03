import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSocialLogin } from './useSocialLogin';

const h = vi.hoisted(() => ({
  calls: [] as string[],
  accessToken: null as string | null,
  location: { href: '' },
  kakaoUrl: vi.fn(),
  googleUrl: vi.fn(),
  clearAccessToken: vi.fn(),
  clearPendingRedirect: vi.fn(),
}));

vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  useState: (initial: unknown) => [initial, vi.fn()],
  useEffect: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/exhibitions/1', search: '', hash: '' }),
}));

vi.mock('@/hooks/queries/useAuth', () => ({
  useKakaoAuthorizationUrl: () => ({ isPending: false, mutateAsync: h.kakaoUrl }),
  useGoogleAuthorizationUrl: () => ({ isPending: false, mutateAsync: h.googleUrl }),
}));

vi.mock('@/stores/authStore', () => ({
  useAuthStore: Object.assign(vi.fn(), {
    getState: () => ({
      accessToken: h.accessToken,
      clearAccessToken: h.clearAccessToken,
    }),
    subscribe: vi.fn(),
    persist: { getOptions: () => ({ name: 'auth-storage' }) },
  }),
}));

vi.mock('@/utils/pendingRedirect', () => ({
  savePendingRedirect: vi.fn(),
  clearPendingRedirect: h.clearPendingRedirect,
}));

beforeEach(() => {
  h.calls = [];
  h.accessToken = 'previous-account-token';
  h.location = {
    get href() {
      return '';
    },
    set href(url: string) {
      h.calls.push(`redirect:${url}`);
    },
  };
  h.clearAccessToken.mockImplementation(() => h.calls.push('clearAccessToken'));
  vi.stubGlobal('window', { location: h.location });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('useSocialLogin', () => {
  it.each([
    ['kakao', h.kakaoUrl, 'https://kauth.kakao.com/oauth/authorize'],
    ['google', h.googleUrl, 'https://accounts.google.com/o/oauth2/auth'],
  ] as const)(
    '%s 로그인 화면으로 떠나기 직전에 저장된 토큰을 지운다',
    async (provider, getUrl, authorizationUrl) => {
      getUrl.mockResolvedValue({ authorizationUrl });

      await useSocialLogin().startLogin(provider);

      expect(h.calls).toEqual(['clearAccessToken', `redirect:${authorizationUrl}`]);
    },
  );

  // 다른 탭이 저장소에만 남긴 토큰도 지워야 하므로 메모리 토큰 유무와 상관없이 지우는지 확인한다
  it('메모리에 토큰이 없어도 로그인 화면으로 떠나기 직전에 저장된 토큰을 지운다', async () => {
    const authorizationUrl = 'https://kauth.kakao.com/oauth/authorize';
    h.accessToken = null;
    h.kakaoUrl.mockResolvedValue({ authorizationUrl });

    await useSocialLogin().startLogin('kakao');

    expect(h.calls).toEqual(['clearAccessToken', `redirect:${authorizationUrl}`]);
  });

  it('로그인 주소를 받지 못하면 토큰을 지우지 않고 이동하지 않는다', async () => {
    h.kakaoUrl.mockRejectedValue(new Error('network'));

    await useSocialLogin().startLogin('kakao');

    expect(h.clearAccessToken).not.toHaveBeenCalled();
    expect(h.calls).toEqual([]);
    expect(h.clearPendingRedirect).toHaveBeenCalledTimes(1);
  });
});
