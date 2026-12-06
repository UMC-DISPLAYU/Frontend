import type {
  ApiResponseDto,
  CursorPaginationDto,
  ImageResponseDto,
  OffsetPageRequestDto,
} from './common.dto';
import type { ImageFitDto, MediaTypeDto } from './file.dto';

/* 인기 · 졸업전시 · 마감 임박 · 검색 목록이 공통으로 내려주는 전시 항목 */
export interface HomeExhibitionDto {
  displayId: number;
  title: string;
  posterImageUrl: string;
  schoolDepartmentName: string;
  startedAt: string;
  endedAt: string;
  /* 종료일까지 남은 일수. 이미 끝난 전시는 음수다 */
  dayLeft: number;
  isArchived: boolean;
  /* 장소가 없는 전시는 비어 올 수 있다 */
  placeName?: string | null;
  /* 대표 포스터가 영상이면 영상 주소(posterImageUrl 은 썸네일), 아니면 null */
  posterVideoUrl?: string | null;
  /* 대표 포스터 보이는 부분 · 보이는 방식 · 가장자리 색(#rrggbb) */
  posterCrop?: PosterCropDto | null;
  posterFit?: ImageFitDto | null;
  posterEdgeColor?: string | null;
}

export type ClosingSoonExhibitionDto = HomeExhibitionDto;

export interface GetClosingSoonDisplaysRequestDto {
  cursor?: string;
  size?: number;
}

export interface GetGraduationDisplaysResponseDataDto {
  exhibitions: HomeExhibitionDto[];
}

export type GetGraduationDisplaysResponseDto = ApiResponseDto<GetGraduationDisplaysResponseDataDto>;

export interface GetClosingSoonDisplaysResponseDataDto {
  exhibitions: ClosingSoonExhibitionDto[];
  pagination: CursorPaginationDto<string>;
}

export type GetClosingSoonDisplaysResponseDto =
  ApiResponseDto<GetClosingSoonDisplaysResponseDataDto>;

/* GET /v1/display/search 항목 */
export type DisplayListItemDto = HomeExhibitionDto;

export interface GetDisplaysRequestDto extends Partial<OffsetPageRequestDto> {
  searchWord?: string | null;
  status?: string | null;
  region?: string | null;
  field?: string | null;
  type?: string | null;
}

//나머지는 선택이고 필수
export interface SearchDisplaysRequestDto {
  searchWord?: string | null;
  status?: string | null;
  region?: string | null;
  field?: string | null;
  type?: string | null;
  /* 생략하면 LATEST */
  sort?: DisplaySearchSort | null;
  cursor: number;
  /* LIKES 다음 페이지에서 응답 nextCursorLikeCount 를 nextCursor 와 함께 보낸다 */
  cursorLikeCount?: number | null;
  size: number;
}

export type DisplaySearchSort = 'LATEST' | 'LIKES';

export interface DisplayListPaginationDto extends CursorPaginationDto<number> {
  /* 좋아요순(LIKES) 검색에서만 내려온다 */
  nextCursorLikeCount?: number | null;
}

//
export interface DisplayListResponseDataDto {
  exhibitions: DisplayListItemDto[];
  pagination: DisplayListPaginationDto;
}

export type GetDisplaysResponseDto = ApiResponseDto<DisplayListResponseDataDto>;

export type SearchDisplaysResponseDto = ApiResponseDto<DisplayListResponseDataDto>;

export interface GetDisplayMapRequestDto {
  southLatitude: number;
  westLongitude: number;
  northLatitude: number;
  eastLongitude: number;
  searchWord?: string;
  cursor?: number;
  size?: number;
  /* true 면 범위 안 예정 · 진행 전시를 한 번에 받는다. size 는 무시되고 cursor 와 함께 보내면 400 */
  all?: boolean;
}

export interface DisplayMapMarkerDto {
  displayId: number;
  title: string;
  startDate: string;
  endDate: string;
  locationName: string;
  posterImageUrl: string;
  latitude: number;
  longitude: number;
  schoolDepartmentName?: string;
  isArchived?: boolean;
}

export interface GetDisplayMapResponseDataDto {
  markers: DisplayMapMarkerDto[];
  pagination: CursorPaginationDto<number>;
}

export type GetDisplayMapResponseDto = ApiResponseDto<GetDisplayMapResponseDataDto>;

/*
 * 공개 시점은 전시 상세 조회로 읽고, 수정은 예약 API로 보냅니다.
 * 숨김(HIDDEN)은 서버가 아직 지원하지 않아 요청 값에서 제외합니다.
 */
export type DisplayContentOpenType = 'IMMEDIATELY' | 'ON_EXHIBITION';

export interface CancelDisplayScreeningResponseDataDto {
  displayId: number;
  screeningId: number;
  status: string;
  screeningStatus: string;
}

export interface DisplayRejectionReasonResponseDataDto {
  displayId: number;
  publishStatus: 'REJECTED';
  rejectionReason: string;
}

/* 대표 포스터에서 카드에 보이는 범위. 원본 이미지 전체를 1로 본 비율(0~1) */
export interface PosterCropDto {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DisplayDetailDto {
  displayId: number;
  ownerUserId: number;
  title: string;
  subtitle: string | null;
  content: string | null;
  location: DisplayLocationDto;
  qnaAccount: string;
  contract: string | null;
  note: string | null;
  organization: string | null;
  department: string | null;
  displayType: string;
  displayFields: string[];
  region: string;
  likeCount: number;
  isArchived?: boolean;
  period: DisplayPeriodDto;
  artworkContentOpen: DisplayContentOpenType;
  exhibitionContentOpen: DisplayContentOpenType;
  /*
   * 일반 관람객에게 작품 · 전시 콘텐츠를 지금 보여도 되는지. 공개 시점 전이어도 서버는 목록을 그대로 주고 이 값만 false 로 준다.
   * 팀원 미리보기와는 상관없다. 예전 응답처럼 없으면 보인다
   */
  artworkContentVisible?: boolean;
  exhibitionContentVisible?: boolean;
  /* 공개 여부(PUBLISHED · DRAFT). 전시 예정 · 중 · 종료는 period 로 계산한다 */
  status: string;
  /* 현재 심사 요청 ID. 심사 중이 아니면 null이고, 심사 요청 취소 API의 screeningId로 쓴다 */
  currentScreeningId: number | null;
  /* 대표 포스터 표시 범위. null 이면 조정 없음 */
  posterCrop?: PosterCropDto | null;
  /* 대표 포스터 보이는 방식 · 가장자리 색(#rrggbb). 전체 보이기면 상세 남는 곳도 이 색 */
  posterFit?: ImageFitDto | null;
  posterEdgeColor?: string | null;
  invitationToken: string | null;
  invitationDisabledAt: string | null;
  images: DisplayImageDto[];
  contentCategories: DisplayContentCategoryDto[];
  teamMembers: DisplayTeamMemberDto[];
  invitations: DisplayInvitationDto[];
  /* 전시 링크(선택). 필드 이름은 백엔드와 확정했고, 실서버 응답에 아직 없을 수 있다 */
  instagramUrl?: string | null;
  websiteUrl?: string | null;
}

export interface DisplayLocationDto {
  placeName: string;
  latitude: number;
  longitude: number;
  roadAddress: string;
}

export interface DisplayPeriodDto {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
}

/* VIDEO 면 imageUrl 은 영상 원본, thumbnailUrl 은 썸네일 이미지다 */
export type DisplayImageDto = ImageResponseDto & {
  mediaType?: MediaTypeDto;
  thumbnailUrl?: string | null;
};

export interface DisplayContentDto {
  contentId: number;
  imageUrl: string;
  width: number;
  height: number;
  sortOrder: number;
  userId: number;
}

export interface DisplayContentCategoryDto {
  categoryId: number;
  name: string;
  description: string | null;
  sortOrder: number;
  contents: DisplayContentDto[];
}

export interface DisplayTeamMemberDto {
  teamMemberId: number | null;
  userId: number;
  displayNickname: string;
  role: string;
  accepted: boolean;
  loggedIn?: boolean;
  artistVerified?: boolean;
}

export interface DisplayInvitationDto {
  invitationId: number;
  displayId: number;
  title: string;
  posterImageUrl?: string;
  schoolDepartmentName?: string;
  startedAt: string;
  endedAt: string;
  dayLeft?: number;
  isArchived?: boolean;
  /* 하위 호환용 - 추후 서버가 내려줄 수 있는 필드 */
  inviterUserId?: number;
  inviteeUserId?: number;
  createdAt?: string;
  status?: string;
}

export type GetDisplayDetailResponseDto = ApiResponseDto<DisplayDetailDto>;

export interface DisplayArtworkListItemDto {
  artworkId: number;
  artworkName: string;
  authorName: string;
  thumbnailImageUrl: string;
}

export interface GetDisplayArtworksRequestDto extends OffsetPageRequestDto {
  sort?: string;
}

// ─── 전시 후기 DTO ──────────────────────────────────────────────────────────

export interface DisplayReviewUserDto {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
}

export interface DisplayReviewImageDto {
  personalFeelingImageId: number;
  imageUrl: string;
  width: number;
  height: number;
  sortOrder: number;
}

export interface DisplayReviewDto {
  displayReviewId: number;
  content: string;
  createdAt: string;
  isDeleted: boolean;
  isMine: boolean;
  user: DisplayReviewUserDto;
  images: DisplayReviewImageDto[];
  likeCount: number;
  isLiked: boolean;
  replyCount: number;
}

export interface GetDisplayReviewsRequestDto {
  cursorId?: number;
  size?: number;
}

export interface CreateDisplayReviewRequestDto {
  content: string;
  images?: DisplayReviewImageRequestDto[];
}

export interface DisplayReviewImageRequestDto {
  imageUrl: string;
  width?: number;
  height?: number;
  sortOrder?: number;
}

export type CreateDisplayReviewResponseDataDto = DisplayReviewDto;

export interface DeleteDisplayReviewResponseDataDto {
  displayReviewId: number;
  deletedAt: string;
}

export interface DisplayReviewLikeResponseDataDto {
  displayReviewId: number;
  liked: boolean;
  likeCount: number;
  createdAt?: string;
  deletedAt?: string;
}

export interface GetDisplayReviewsResponseDataDto {
  reviews: DisplayReviewDto[];
  nextCursorId: number | null;
  size: number;
  hasNext: boolean;
}

export interface DisplayReviewReplyUserDto {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
}

export interface DisplayReviewReplyImageDto {
  imageUrl: string;
  width?: number;
  height?: number;
  sortOrder?: number;
}

export interface DisplayReviewReplyDto {
  displayReviewReplyId: number;
  content: string;
  createdAt: string;
  user: DisplayReviewReplyUserDto;
  isTeamMember: boolean;
  likeCount: number;
  isLiked: boolean;
  images?: DisplayReviewReplyImageDto[];
}

export interface GetDisplayReviewRepliesRequestDto {
  cursorId?: number;
  size?: number;
}

export interface CreateDisplayReviewReplyRequestDto {
  content: string;
  images?: DisplayReviewImageRequestDto[];
}

/* 답글 생성 응답은 목록 항목(DisplayReviewReplyDto)과 모양이 달라, user 중첩 객체 대신
 * userId/nickname이 평평하게 옵니다. likeCount/isLiked는 막 만든 답글이라 항상 0/false로
 * 확정이라 응답에 없습니다. */
export interface CreateDisplayReviewReplyResponseDataDto {
  displayReviewReplyId: number;
  createdAt: string;
  content: string;
  displayReviewId: number;
  userId: number;
  nickname: string;
  isTeamMember: boolean;
  images?: DisplayReviewReplyImageDto[];
}

export interface DeleteDisplayReviewReplyResponseDataDto {
  displayReviewReplyId: number;
  deletedAt: string;
}

export interface DisplayReviewReplyLikeResponseDataDto {
  displayReviewReplyId: number;
  liked: boolean;
  likeCount: number;
  createdAt?: string;
  deletedAt?: string;
}

export interface GetDisplayReviewRepliesResponseDataDto {
  replies: DisplayReviewReplyDto[];
  nextCursorId: number | null;
  size: number;
  hasNext: boolean;
}

export interface MyDisplayReviewDto {
  displayReviewId: number;
  displayId: number;
  displayName: string;
  content: string;
  createdAt: string;
}

export interface GetMyDisplayReviewsResponseDataDto {
  reviews: MyDisplayReviewDto[];
  nextCursorId: number | null;
  size: number;
  hasNext: boolean;
}

export type GetMyDisplayReviewsResponseDto = ApiResponseDto<GetMyDisplayReviewsResponseDataDto>;

/* 포스터 한 장. VIDEO 면 thumbnailUrl 이 필수이고, IMAGE 면 보내지 않는다 */
export interface DisplayMediaRequestDto {
  imageUrl: string;
  mediaType: MediaTypeDto;
  thumbnailUrl?: string;
}

export interface CreateDisplayRequestDto {
  title: string;
  /* posterImageUrl · displayImageUrl 은 이미지 전용 옛 필드다. posterMedia · displayMedia 와 함께 보내면 400 */
  posterImageUrl?: string;
  displayImageUrl?: string[];
  posterMedia?: DisplayMediaRequestDto;
  displayMedia?: DisplayMediaRequestDto[];
  type: string;
  fields: string[];
  region: string;
  startDate: string;
  endDate: string;
  openTime: string;
  closeTime: string;
  locationName: string;
  latitude: number;
  longitude: number;
  roadAddress: string;
  /* 서버 필수값입니다. 이 전시에서 쓸 표시명입니다. */
  displayNickname: string;
  qnaAccount?: string;
  contract?: string;
  schoolOrOrganization: string;
  departmentOrClub?: string;
  subtitle?: string;
  description?: string;
  precautions?: string | null;
  /* 선택. https:// 로 시작하는 전체 주소만 받고 빈 문자열은 안 된다(없으면 보내지 않는다) */
  instagramUrl?: string;
  websiteUrl?: string;
  /* 생략하면 조정 없이 만든다 */
  posterCrop?: PosterCropDto;
  /* 생략하면 FILL 로 저장한다. 화면은 항상 보낸다(영상 대표는 FILL) */
  posterFit?: ImageFitDto;
  posterEdgeColor?: string;
  departmentOrClubValid?: boolean;
  regionValid?: boolean;
}

export type CreateDisplayResponseDataDto = DisplayDetailDto;

export type CreateDisplayResponseDto = ApiResponseDto<CreateDisplayResponseDataDto>;

export interface UpdateDisplayRequestDto {
  displayId?: number;
  title?: string;
  posterImageUrl?: string;
  /* 생략하면 그대로 두고, displayMedia 를 빈 배열로 보내면 추가 포스터를 모두 지운다 */
  posterMedia?: DisplayMediaRequestDto;
  displayMedia?: DisplayMediaRequestDto[];
  type?: string;
  fields?: string[];
  schoolOrOrganization?: string | null;
  departmentOrClub?: string | null;
  hostOrganizationName?: string | null;
  subtitle?: string | null;
  description?: string | null;
  startDate?: string;
  endDate?: string;
  openTime?: string;
  closeTime?: string;
  placeName?: string;
  precautions?: string | null;
  fieldsValid?: boolean;
  /* 링크 · 위치 · 포스터 범위는 생략하거나 null 이면 기존 값을 유지한다. 링크는 빈 문자열을 보내야 지워진다 */
  instagramUrl?: string | null;
  websiteUrl?: string | null;
  roadAddress?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  region?: CreateDisplayRequestDto['region'] | null;
  /* 대표 포스터 주소가 바뀌면 서버가 초기화한다 */
  posterCrop?: PosterCropDto | null;
  /* 생략하거나 null 이면 기존 값을 유지한다. 대표 포스터 주소가 바뀌어도 초기화하지 않으니 항상 보낸다(영상 대표는 FILL) */
  posterFit?: ImageFitDto | null;
  posterEdgeColor?: string | null;
}

export type UpdateDisplayResponseDataDto = DisplayDetailDto;

export type UpdateDisplayResponseDto = ApiResponseDto<UpdateDisplayResponseDataDto>;

export interface UpdateDisplayReservationRequestDto {
  artworkContentOpen: DisplayContentOpenType;
  exhibitionContentOpen: DisplayContentOpenType;
}

export type UpdateDisplayReservationResponseDataDto = DisplayDetailDto;

export type UpdateDisplayReservationResponseDto =
  ApiResponseDto<UpdateDisplayReservationResponseDataDto>;

export interface DeleteDisplayResponseDataDto {
  displayId: number;
  isDeleted: boolean;
}

export type DeleteDisplayResponseDto = ApiResponseDto<DeleteDisplayResponseDataDto>;

/* 스웨거 응답은 displayId와 likeCount만 담깁니다. 좋아요 여부는 요청 종류로 판단합니다. */
export interface ToggleDisplayLikeResponseDataDto {
  displayId: number;
  isLiked?: boolean;
  likeCount: number;
}

export type ToggleDisplayLikeResponseDto = ApiResponseDto<ToggleDisplayLikeResponseDataDto>;

export interface DisplayLikeStatusResponseDataDto {
  isLiked: boolean;
}

export type DisplayLikeStatusResponseDto = ApiResponseDto<DisplayLikeStatusResponseDataDto>;

export type DisplayPublishStatus = 'PUBLISHED' | 'DRAFT' | 'PENDING_REVIEW' | 'REJECTED';

export interface MyDisplayDto {
  displayId: number;
  title: string;
  displayStatus: string;
  startDate: string;
  endDate: string;
  school: string;
  department: string;
  placeName: string;
  postImageUrl: string;
  /* 대표 포스터가 영상이면 영상 주소(postImageUrl 은 썸네일), 아니면 null */
  posterVideoUrl?: string | null;
  posterCrop?: PosterCropDto | null;
  posterFit?: ImageFitDto | null;
  posterEdgeColor?: string | null;
  isLeader?: boolean;
  /* 이 전시에서 내 역할. 내 전시 목록(GET /display/me)에만 있다 */
  role?: DisplayMemberRole;
  publishStatus?: DisplayPublishStatus;
  displayNickname?: string;
  artistName?: string;
}

export interface GetMyDisplaysResponseDataDto {
  createdDisplays: MyDisplayDto[];
  participatedDisplays: MyDisplayDto[];
}

export interface UpdateMyDisplayNicknameRequestDto {
  displayId: number;
  displayNickname: string;
}

export type ArtistDisplayDto = MyDisplayDto;

export interface GetArtistDisplaysResponseDataDto {
  createdDisplays: ArtistDisplayDto[];
  participatedDisplays: ArtistDisplayDto[];
}

export interface InviteDisplayMemberRequestDto {
  inviteeUserId: number;
  role?: 'TEAM_MEM';
}

/* GET /display/{displayId}/members 응답의 팀원 항목. 참여/대기 팀원 모두 이 형태를 공유합니다. */
export interface DisplayMemberEntryDto extends DisplayTeamMemberDto {
  loggedIn: boolean;
  artistVerified: boolean;
  /** 기본 닉네임. displayNickname(전시 작가명) 아래에 보여 준다. 서버는 없으면 빈 문자열을 준다 */
  nickname: string;
  /** 초대 대기 항목의 초대 ID(초대 취소에 쓴다). 수락한 팀원은 null */
  invitationId?: number | null;
  /** 프로필 사진 주소. 없으면 기본 아바타를 보여 준다 */
  profileImageUrl?: string | null;
}

/* 서버가 실제로 내려주는 원본 응답 — 참여 팀원과 초대 대기 팀원이 배열로 분리되어 있습니다. */
export interface DisplayMemberListRawResponseDataDto {
  displayId: number;
  memberAccept: DisplayMemberEntryDto[];
  memberPending: DisplayMemberEntryDto[];
}

/*
 * memberAccept + memberPending을 합친 members도 함께 내려줍니다.
 * 기존 화면들이 accepted 플래그로 구분해 쓰던 통합 목록과의 호환을 위해서입니다.
 */
export interface DisplayMemberListResponseDataDto {
  displayId: number;
  members: DisplayMemberEntryDto[];
  memberAccept: DisplayMemberEntryDto[];
  memberPending: DisplayMemberEntryDto[];
}

/* 대표자는 TEAM_LEADER, 관리자는 MANAGER, 일반 팀원은 TEAM_MEM 입니다. */
export type DisplayMemberRole = 'TEAM_LEADER' | 'MANAGER' | 'TEAM_MEM';

export interface ChangeDisplayMemberRoleRequestDto {
  role: Exclude<DisplayMemberRole, 'TEAM_LEADER'>;
}

export interface DisplayMemberRoleResponseDataDto {
  displayId: number;
  teamMemberId: number;
  userId: number;
  role: string;
}

export interface RemoveDisplayMemberResponseDataDto {
  displayId: number;
  removedMemberId: number;
  removedUserId: number;
  deletedArtworkCount: number;
}

export interface TransferDisplayLeaderRequestDto {
  targetMemberId: number;
}

export interface DisplayLeaderTransferMemberDto {
  teamMemberId: number;
  userId: number;
  role: string;
}

export interface DisplayLeaderTransferResponseDataDto {
  displayId: number;
  previousLeader: DisplayLeaderTransferMemberDto;
  newLeader: DisplayLeaderTransferMemberDto;
}

export interface DisplayMemberInvitationResponseDataDto {
  invitationId: number;
  displayId: number;
  inviterUserId: number;
  inviteeUserId: number;
  status: string;
  createdAt: string;
  respondedAt?: string | null;
}

/* POST /display/{displayId}/invitation — 서버가 완성된 초대 URL을 그대로 내려줍니다. */
export interface CreateDisplayInvitationLinkResponseDataDto {
  displayId: number;
  invitationUrl: string;
}

/*
 * GET /display/{displayId}/invitation — 팀장만. 링크가 없으면 만들고, 있으면 같은 URL을 돌려줍니다.
 * 꺼진 링크는 410(DISPLAY_INVITATION_DISABLED), 원본 토큰이 없는 예전 링크는 409(DISPLAY_INVITATION_REISSUE_REQUIRED)이고 링크를 바꾸지 않습니다.
 */
export interface GetDisplayInvitationLinkResponseDataDto {
  displayId: number;
  invitationUrl: string;
}

/* PATCH /display/{displayId}/invitation — body { enabled: false } 로 끕니다. */
export interface DisableDisplayInvitationLinkResponseDataDto {
  displayId: number;
  invitationDisabledAt: string;
}

export interface MyDisplayInvitationDto {
  invitationId: number;
  displayId: number;
  thumbnailUrl: string | null;
  startDate: string;
  endDate: string;
  location: string;
  leaderName: string;
  userNickname?: string;
  schoolDepartmentName?: string;
  title: string;
  placeName: string;
  status?: string;
}

export interface MyDisplayInvitationListResponseDataDto {
  invitations: MyDisplayInvitationDto[];
}

export interface AcceptDisplayInvitationRequestDto {
  displayNickname: string;
}
