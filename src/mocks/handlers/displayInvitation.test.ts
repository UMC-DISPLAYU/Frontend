import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';

import { displayHandlers } from './display';
import { displayMemberHandlers } from './displayMember';

const server = setupServer(...displayHandlers, ...displayMemberHandlers);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());
afterEach(() => {
  vi.unstubAllGlobals();
});

const BASE = 'http://localhost/api/v1';

const getData = async (path: string, init?: RequestInit) => {
  const response = await fetch(`${BASE}${path}`, init);
  const body = await response.json();
  return body.success.data;
};

const post = (path: string, body?: unknown) =>
  getData(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

// 목 데이터는 모듈 상태라 테스트가 순서대로 이어진다(받은 초대 2건 → 거절 → 수락)
it('받은 초대 목록에 처리 대기 초대가 있다', async () => {
  const data = await getData('/display-invitations/me');

  expect(data.invitations.map((item: { invitationId: number }) => item.invitationId)).toEqual([
    1, 2,
  ]);
});

it('거절한 초대는 목록에서 빠진다', async () => {
  const rejected = await post('/display-invitations/1/reject');
  const data = await getData('/display-invitations/me');

  expect(rejected).toMatchObject({ invitationId: 1, status: 'REJECTED' });
  expect(data.invitations.map((item: { invitationId: number }) => item.invitationId)).toEqual([2]);
});

it('수락하면 목록에서 빠지고 응답에 전시 id 가 온다', async () => {
  const accepted = await post('/display-invitations/2/accept', { displayNickname: '김디유' });
  const data = await getData('/display-invitations/me');

  expect(accepted).toMatchObject({ invitationId: 2, displayId: 102, status: 'ACCEPTED' });
  expect(data.invitations).toEqual([]);
});

it('수락한 뒤에도 팀원 관리 목의 대표자 · 팀원 목록이 그대로 있다', async () => {
  const data = await getData('/display/102/members');
  const roles = data.memberAccept.map((member: { role: string }) => member.role);

  expect(roles).toContain('TEAM_LEADER');
  expect(roles).toContain('TEAM_MEM');
  expect(data.memberPending.length).toBeGreaterThan(0);
});

it('초대 링크 조회는 부를 때마다 같은 링크를 돌려준다', async () => {
  // 목 핸들러가 브라우저 주소로 링크를 만든다
  vi.stubGlobal('window', { location: { origin: 'http://localhost' } });
  const first = await getData('/display/102/invitation');
  const second = await getData('/display/102/invitation');

  expect(first.invitationUrl).toMatch(/\/display\/invitation\/.+/);
  expect(second.invitationUrl).toBe(first.invitationUrl);
});

it.each(['display-manager', 'display-member'])(
  '팀장이 아니면(%s) 초대 링크 조회는 403 을 준다',
  async (scenario) => {
    vi.stubGlobal('window', {
      location: { origin: 'http://localhost', search: `?mock=${scenario}` },
    });
    const response = await fetch(`${BASE}/display/102/invitation`);

    expect(response.status).toBe(403);
  },
);

it('꺼진 링크는 조회해도 다시 켜지지 않고 410 을 준다', async () => {
  await fetch(`${BASE}/display/102/invitation`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: false }),
  });
  const response = await fetch(`${BASE}/display/102/invitation`);
  const body = await response.json();

  expect(response.status).toBe(410);
  expect(body.error.code).toBe('DISPLAY_INVITATION_DISABLED');
});
