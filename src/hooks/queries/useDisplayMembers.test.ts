import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/api/apiError';
import { queryKeys } from '@/api/queryKeys';

import {
  useCancelDisplayInvitation,
  useChangeDisplayMemberRole,
  useDisplayInvitationUrl,
  useInviteDisplayMember,
  useRemoveDisplayMember,
  useToggleDisplayInvitationLink,
  useTransferDisplayLeader,
} from './useDisplayMembers';

const h = vi.hoisted(() => ({
  cancelQueries: vi.fn(),
  invalidateQueries: vi.fn(),
  setQueryData: vi.fn(),
  api: {
    cancelDisplayInvitation: vi.fn(),
    changeDisplayMemberRole: vi.fn(),
    createDisplayInvitation: vi.fn(),
    disableDisplayInvitation: vi.fn(),
    getDisplayInvitation: vi.fn(),
    getDisplayMembers: vi.fn(),
    inviteDisplayMember: vi.fn(),
    removeDisplayMember: vi.fn(),
    transferDisplayLeader: vi.fn(),
  },
}));

// 훅이 만든 옵션만 꺼내 보려고 useMutation 이 옵션을 그대로 돌려주게 한다
vi.mock('@tanstack/react-query', () => ({
  useMutation: (options: unknown) => options,
  useQuery: (options: unknown) => options,
  useQueryClient: () => ({
    cancelQueries: h.cancelQueries,
    invalidateQueries: h.invalidateQueries,
    setQueryData: h.setQueryData,
  }),
}));
vi.mock('@/api/endpoints', () => h.api);

type MutationOptions = {
  mutationFn: (variables?: unknown) => unknown;
  onMutate: () => unknown;
  onSuccess: (data?: unknown) => unknown;
};
const options = (hook: unknown) => hook as MutationOptions;
const invalidatedKeys = () =>
  h.invalidateQueries.mock.calls.map(([filters]) => (filters as { queryKey: unknown }).queryKey);

afterEach(() => {
  vi.clearAllMocks();
});

describe('useInviteDisplayMember', () => {
  it('팀원 목록 · 전시 상세를 다시 받을 때까지 요청 중으로 남는다', async () => {
    let finishRefetch = () => {};
    h.invalidateQueries.mockReturnValue(new Promise<void>((resolve) => (finishRefetch = resolve)));
    const { mutationFn, onSuccess } = options(useInviteDisplayMember(7));

    await mutationFn(42);
    expect(h.api.inviteDisplayMember).toHaveBeenCalledWith(7, {
      inviteeUserId: 42,
      role: 'TEAM_MEM',
    });

    let settled = false;
    void Promise.resolve(onSuccess()).then(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);

    finishRefetch();
    await vi.waitFor(() => expect(settled).toBe(true));
    expect(invalidatedKeys()).toEqual([
      queryKeys.displayInvitations.all,
      queryKeys.displayMembers.byDisplayId(7),
      queryKeys.displays.detail(7),
    ]);
  });
});

describe('useDisplayInvitationUrl', () => {
  type QueryOptions = {
    queryFn: (context: { signal: AbortSignal }) => Promise<unknown>;
    enabled: boolean;
  };
  const queryOptions = (hook: unknown) => hook as QueryOptions;

  it('링크가 켜져 있으면 조회 API로 주소를 받고 다시 발급하지 않는다', async () => {
    const url = 'https://www.displayu.co.kr/display/invitation/raw-token';
    const { signal } = new AbortController();
    h.api.getDisplayInvitation.mockResolvedValue({ displayId: 7, invitationUrl: url });
    const { queryFn, enabled } = queryOptions(useDisplayInvitationUrl(7, true));

    expect(enabled).toBe(true);
    await expect(queryFn({ signal })).resolves.toBe(url);
    expect(h.api.getDisplayInvitation).toHaveBeenCalledWith(7, signal);
    expect(h.api.createDisplayInvitation).not.toHaveBeenCalled();
  });

  it('원본 토큰이 없는 기존 링크(409)면 다시 발급하지 않고 그대로 던진다', async () => {
    const error = new ApiError('재발급 필요', {
      code: 'DISPLAY_INVITATION_REISSUE_REQUIRED',
      status: 409,
    });
    h.api.getDisplayInvitation.mockRejectedValue(error);
    const { queryFn } = queryOptions(useDisplayInvitationUrl(7, true));

    await expect(queryFn({ signal: new AbortController().signal })).rejects.toBe(error);
    expect(h.api.createDisplayInvitation).not.toHaveBeenCalled();
    expect(h.invalidateQueries).not.toHaveBeenCalled();
  });

  it('꺼진 링크(410)면 던지고 전시 상세를 다시 받아 꺼짐으로 바꾼다', async () => {
    const error = new ApiError('비활성화', { code: 'DISPLAY_INVITATION_DISABLED', status: 410 });
    h.api.getDisplayInvitation.mockRejectedValue(error);
    const { queryFn } = queryOptions(useDisplayInvitationUrl(7, true));

    await expect(queryFn({ signal: new AbortController().signal })).rejects.toBe(error);
    expect(invalidatedKeys()).toEqual([queryKeys.displays.detail(7)]);
    expect(h.api.createDisplayInvitation).not.toHaveBeenCalled();
  });

  it('다른 오류는 다시 발급하지 않고 그대로 던진다', async () => {
    const error = new ApiError('서버 오류', { code: 'INTERNAL_SERVER_ERROR', status: 500 });
    h.api.getDisplayInvitation.mockRejectedValue(error);
    const { queryFn } = queryOptions(useDisplayInvitationUrl(7, true));

    await expect(queryFn({ signal: new AbortController().signal })).rejects.toBe(error);
    expect(h.api.createDisplayInvitation).not.toHaveBeenCalled();
    expect(h.invalidateQueries).not.toHaveBeenCalled();
  });

  it('링크가 꺼져 있거나 전시 id 가 없으면 조회하지 않는다', () => {
    expect(queryOptions(useDisplayInvitationUrl(7, false)).enabled).toBe(false);
    expect(queryOptions(useDisplayInvitationUrl(0, true)).enabled).toBe(false);
    expect(queryOptions(useDisplayInvitationUrl(Number.NaN, true)).enabled).toBe(false);
  });
});

describe('useToggleDisplayInvitationLink', () => {
  it('켜면 발급 응답의 invitationUrl 을, 끄면 null 을 돌려준다', async () => {
    const url = 'https://www.displayu.co.kr/display/invitation/raw-token';
    h.api.createDisplayInvitation.mockResolvedValue({ displayId: 7, invitationUrl: url });
    const { mutationFn } = options(useToggleDisplayInvitationLink(7));

    await expect(mutationFn(true)).resolves.toBe(url);
    expect(h.api.createDisplayInvitation).toHaveBeenCalledWith(7);
    expect(h.api.disableDisplayInvitation).not.toHaveBeenCalled();

    await expect(mutationFn(false)).resolves.toBeNull();
    expect(h.api.disableDisplayInvitation).toHaveBeenCalledWith(7);
  });

  it('받은 링크 주소를 캐시에 넣고 전시 상세를 다시 받을 때까지 기다린다', async () => {
    h.invalidateQueries.mockResolvedValue(undefined);
    const url = 'https://www.displayu.co.kr/display/invitation/raw-token';
    const { onSuccess } = options(useToggleDisplayInvitationLink(7));

    await expect(onSuccess(url)).resolves.toBeUndefined();
    expect(h.setQueryData).toHaveBeenCalledWith(queryKeys.displays.invitationUrl(7), url);
    expect(invalidatedKeys()).toEqual([queryKeys.displays.detail(7)]);
  });

  it('바꾸기 전에 진행 중인 링크 조회를 취소한다(옛 링크가 캐시를 덮어쓰지 않게)', async () => {
    h.cancelQueries.mockResolvedValue(undefined);
    const { onMutate } = options(useToggleDisplayInvitationLink(7));

    await onMutate();
    expect(h.cancelQueries).toHaveBeenCalledWith({
      queryKey: queryKeys.displays.invitationUrl(7),
    });
  });

  it('끄면 캐시에 남은 링크 주소를 지운다', async () => {
    const { onSuccess } = options(useToggleDisplayInvitationLink(7));

    await onSuccess(null);
    expect(h.setQueryData).toHaveBeenCalledWith(queryKeys.displays.invitationUrl(7), null);
  });
});

describe('useChangeDisplayMemberRole', () => {
  it.each(['MANAGER', 'TEAM_MEM'] as const)('%s 로 바꾼다', async (role) => {
    const { mutationFn } = options(useChangeDisplayMemberRole(7));

    await mutationFn({ memberId: 3, role });
    expect(h.api.changeDisplayMemberRole).toHaveBeenCalledWith(7, 3, { role });
  });
});

describe('useRemoveDisplayMember', () => {
  it('내보낸 팀원의 작품이 지워지므로 모든 작품 목록도 다시 받는다', async () => {
    h.invalidateQueries.mockResolvedValue(undefined);
    const { mutationFn, onSuccess } = options(useRemoveDisplayMember(7));

    await mutationFn(3);
    await onSuccess();
    expect(h.api.removeDisplayMember).toHaveBeenCalledWith(7, 3);
    expect(invalidatedKeys()).toContainEqual(queryKeys.displayArtworks.lists());
    expect(invalidatedKeys()).toContainEqual(queryKeys.displayMembers.byDisplayId(7));
  });
});

describe('useTransferDisplayLeader', () => {
  it('다시 불러오기를 기다리지 않고 바로 끝난다(완료 화면으로 먼저 넘어가야 한다)', async () => {
    h.invalidateQueries.mockReturnValue(new Promise(() => {}));
    const { mutationFn, onSuccess } = options(useTransferDisplayLeader(7));

    await mutationFn(5);
    expect(h.api.transferDisplayLeader).toHaveBeenCalledWith(7, { targetMemberId: 5 });
    expect(onSuccess()).toBeUndefined();
    expect(invalidatedKeys()).toEqual([
      queryKeys.displayMembers.byDisplayId(7),
      queryKeys.displays.detail(7),
      queryKeys.displays.lists(),
    ]);
  });
});

describe('useCancelDisplayInvitation', () => {
  it('초대 ID 로 취소하고 팀원 목록 · 전시 상세 · 초대 목록을 다시 받는다', async () => {
    h.invalidateQueries.mockResolvedValue(undefined);
    const { mutationFn, onSuccess } = options(useCancelDisplayInvitation(7));

    await mutationFn(31);
    expect(h.api.cancelDisplayInvitation).toHaveBeenCalledWith(31);

    await onSuccess();
    expect(invalidatedKeys()).toEqual(
      expect.arrayContaining([
        queryKeys.displayInvitations.all,
        queryKeys.displayMembers.byDisplayId(7),
        queryKeys.displays.detail(7),
      ]),
    );
  });
});
