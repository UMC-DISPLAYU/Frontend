import { useEffect, useRef } from 'react';

import { Link } from 'react-router-dom';

import { Overlay } from '@/components/ui';
import { toast } from '@/stores/toastStore';
import { cn } from '@/utils/cn';

const CONTACT_EMAIL = 'displayu.official@gmail.com';

/** 메일 앱이 뜰 틈을 주고 시트를 닫는다(프로토타입 0.3초) */
const CLOSE_AFTER_MAIL_MS = 300;

const BUTTON_CLASS =
  'typography-body-lg-semibold grid h-11 cursor-pointer place-items-center rounded-12 transition-transform duration-fast ease-standard focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-96';

interface ContactSheetProps {
  open: boolean;
  onClose: () => void;
}

export function ContactSheet({ open, onClose }: ContactSheetProps) {
  const closeTimerRef = useRef<number | undefined>(undefined);

  // 닫고 곧바로 다시 열었을 때 이전 메일 보내기 타이머가 새로 연 시트를 닫지 않게 한다
  useEffect(() => () => window.clearTimeout(closeTimerRef.current), [open]);

  const copyAddress = async () => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      copied = false;
    }
    onClose();
    toast(copied ? '주소를 복사했어요' : '주소를 복사하지 못했어요');
  };

  const closeAfterMail = () => {
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(onClose, CLOSE_AFTER_MAIL_MS);
  };

  return (
    <Overlay
      open={open}
      onClose={onClose}
      // Overlay 의 제목 위 여백을 프로토타입 제목 위치(시트 위에서 32px)에 맞춘다
      title={<span className="-mt-1 block tablet:mt-2">문의하기</span>}
      showCloseButton={false}
      className="tablet:pb-4 tablet:shadow-none"
      footer={
        <div className="mt-1 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void copyAddress()}
            className={cn(BUTTON_CLASS, 'bg-secondary text-primary')}
          >
            주소 복사
          </button>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            onClick={closeAfterMail}
            className={cn(BUTTON_CLASS, 'bg-interactive-primary text-quaternary')}
          >
            메일 보내기
          </a>
        </div>
      }
    >
      {/* 오버레이가 쌓은 history 기록 위에 쌓이지 않게 replace 로 이동한다 */}
      <Link
        replace
        to="/policy?doc=faq"
        className="group typography-body-xl-medium flex min-h-14 items-center justify-between gap-3 border-y border-bg-tertiary text-primary focus-visible:outline-2 focus-visible:outline-focus"
      >
        <span className="underline-offset-3 group-hover:underline">자주 묻는 질문</span>
        <svg
          aria-hidden="true"
          className="size-5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.7}
          viewBox="0 0 24 24"
        >
          <path d="m9 5 7 7-7 7" />
        </svg>
      </Link>
      <p className="typography-body-xl-medium mt-4 break-all text-primary select-all">
        {CONTACT_EMAIL}
      </p>
    </Overlay>
  );
}
