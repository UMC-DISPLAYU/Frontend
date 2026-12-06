import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/api/apiError';
import type { ChangeDisplayMemberRoleRequestDto } from '@/api/dto';
import {
  cancelDisplayInvitation,
  changeDisplayMemberRole,
  createDisplayInvitation,
  disableDisplayInvitation,
  getDisplayInvitation,
  getDisplayMembers,
  inviteDisplayMember,
  removeDisplayMember,
  transferDisplayLeader,
} from '@/api/endpoints';
import { queryKeys } from '@/api/queryKeys';

import { invalidateArtworksOfDisplay } from './displayArtworkCache';

export const useDisplayMembers = (displayId: number) =>
  useQuery({
    queryKey: queryKeys.displayMembers.byDisplayId(displayId),
    queryFn: async () => {
      const data = await getDisplayMembers(displayId);
      const members = [...(data.memberAccept ?? []), ...(data.memberPending ?? [])];
      return { ...data, members };
    },
    enabled: displayId > 0,
    /* 초대받은 사람이 다른 세션에서 수락하는 건 이 브라우저의 캐시를 무효화하지 못하므로,
       대기 중인 초대가 남아있는 동안은 폴링으로 수락 여부를 반영합니다. */
    refetchInterval: (query) => (query.state.data?.memberPending.length ? 5000 : false),
  });

/* 전시 상세의 teamMembers도 팀원 목록과 함께 바뀌므로(권한 판단에 쓰임) 같이 다시 불러옵니다. */
const refetchTeam = (queryClient: QueryClient, displayId: number) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.displayMembers.byDisplayId(displayId) }),
    queryClient.invalidateQueries({ queryKey: queryKeys.displays.detail(displayId) }),
  ]);

export const useInviteDisplayMember = (displayId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inviteeUserId: number) =>
      inviteDisplayMember(displayId, { inviteeUserId, role: 'TEAM_MEM' }),
    // 검색 결과의 버튼이 `초대 대기`로 바뀔 때까지 요청 중 상태를 유지합니다
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.displayInvitations.all });
      return refetchTeam(queryClient, displayId);
    },
  });
};

/*
 * 전시 상세의 invitationToken 은 해시된 값이라 링크로 쓸 수 없어 초대 링크 조회 API로 주소를 받는다.
 * 조회는 링크가 없으면 새로 만들고 꺼진 링크에는 410 을 주므로, 켜져 있을 때만 부른다.
 * 원본 토큰이 없는 예전 링크(409)는 다시 발급하지 않고 실패로 둔다. 토글을 껐다 켜면 새 링크가 생긴다.
 */
export const useDisplayInvitationUrl = (displayId: number, linkEnabled: boolean) => {
  const queryClient = useQueryClient();

  return useQuery<string | null>({
    queryKey: queryKeys.displays.invitationUrl(displayId),
    queryFn: async ({ signal }) => {
      try {
        return (await getDisplayInvitation(displayId, signal)).invitationUrl;
      } catch (error) {
        // 다른 곳에서 링크를 껐다. 전시 상세를 다시 받아 꺼짐으로 보이게 한다
        if (error instanceof ApiError && error.code === 'DISPLAY_INVITATION_DISABLED') {
          void queryClient.invalidateQueries({ queryKey: queryKeys.displays.detail(displayId) });
        }
        throw error;
      }
    },
    enabled: displayId > 0 && linkEnabled,
  });
};

/* 켜면 새 초대 링크를 발급하고, 끄면 지금 링크를 비활성화합니다. */
export const useToggleDisplayInvitationLink = (displayId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (enabled: boolean) => {
      if (!enabled) {
        await disableDisplayInvitation(displayId);
        return null;
      }
      const { invitationUrl } = await createDisplayInvitation(displayId);
      return invitationUrl;
    },
    // 진행 중인 조회가 끄는 도중 끝나 옛 링크를 캐시에 덮어쓰지 않게 취소한다
    onMutate: () =>
      queryClient.cancelQueries({ queryKey: queryKeys.displays.invitationUrl(displayId) }),
    // 켜짐 · 꺼짐은 전시 상세로 판단하므로 다시 받을 때까지 요청 중 상태를 유지합니다
    onSuccess: (invitationUrl) => {
      queryClient.setQueryData(queryKeys.displays.invitationUrl(displayId), invitationUrl);
      return queryClient.invalidateQueries({ queryKey: queryKeys.displays.detail(displayId) });
    },
  });
};

export const useChangeDisplayMemberRole = (displayId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      memberId,
      role,
    }: {
      memberId: number;
      role: ChangeDisplayMemberRoleRequestDto['role'];
    }) => changeDisplayMemberRole(displayId, memberId, { role }),
    onSuccess: () => refetchTeam(queryClient, displayId),
  });
};

export const useCancelDisplayInvitation = (displayId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: number) => cancelDisplayInvitation(invitationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.displayInvitations.all });
      return refetchTeam(queryClient, displayId);
    },
  });
};

export const useRemoveDisplayMember = (displayId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberId: number) => removeDisplayMember(displayId, memberId),
    onSuccess: () => {
      // 내보낸 팀원이 작가로 등록된 작품은 서버에서 함께 삭제되어 작품 목록 · 상세 · 보관함에서도 빠집니다
      invalidateArtworksOfDisplay(queryClient, displayId);
      void queryClient.invalidateQueries({ queryKey: queryKeys.archives.works.all() });
      return refetchTeam(queryClient, displayId);
    },
  });
};

export const useTransferDisplayLeader = (displayId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (targetMemberId: number) => transferDisplayLeader(displayId, { targetMemberId }),
    /*
     * 다시 불러오기를 기다리지 않습니다. 기다리면 바뀐 전시 상세로 팀원 관리 화면의 대표자 권한 가드가 먼저 동작해
     * 완료 화면으로 넘어가기 전에 다른 화면으로 밀려납니다.
     */
    onSuccess: () => {
      void refetchTeam(queryClient, displayId);
      void queryClient.invalidateQueries({ queryKey: queryKeys.displays.lists() });
    },
  });
};
