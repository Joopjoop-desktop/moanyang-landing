import { forwardRef, type ReactNode, type Ref } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, type EventKind } from './Calendar';
import { CatFace, type CatMood } from './CatFace';
import iconX from '../../assets/figma/icon-x.svg';
import iconMinus from '../../assets/figma/minus-white.svg';
import appLogo from '../../assets/figma/app-logo.svg';
import speechBubble from '../../assets/figma/speech-bubble.svg';
import chevronLeft from '../../assets/figma/chevron-left.svg';
import chevronRight from '../../assets/figma/chevron-right.svg';
import clsx from 'clsx';

/** 달 이동·오늘 버튼 */
const NAV_BTN =
  'inline-flex h-7 items-center justify-center rounded-[4px] bg-gray-g20 drop-shadow-[0_2px_2px_rgba(42,42,42,0.15)]';
/** 입력창 안 글자 (안내 문구·붙여넣은 글) */
const INPUT_LINE_TEXT = 'text-[16px] leading-[22px]';

export const APP_WIDTH = 1336;
export const APP_HEIGHT = 824;

export type DragPill = { title: string; x: number; y: number };

type MoaNyangAppProps = {
  /** '한 번 더 확인해 주세요' 개수 */
  count: number;
  /** 입력창에 들어 있는 글 */
  inputText?: string;
  /** 캐릭터 표정 (기본: 오늘 할 일이 남아 있을 때의 얼굴) */
  catMood?: CatMood;
  /** 먹이주기 버튼이 눌린 순간 */
  feedPressed?: boolean;
  /** 입력창 위로 무언가를 끌고 와서 놓을 수 있는 상태 */
  inputActive?: boolean;
  /** 무언가를 잡고 있는 동안 놓을 곳을 분홍 점선으로 표시 (앱에는 없는 체험용 안내) */
  inputHint?: boolean;
  day23Event?: string | null;
  /** 23일 일정 칩 모양 (기본: 할 일과 날짜가 모두 있는 일정) */
  day23Kind?: EventKind;
  /** '한 번 더 확인해 주세요' 목록 (카드들) */
  list?: ReactNode;
  /** 카드를 끄는 동안 커서를 따라다니는 제목 (서비스 화면 좌표) */
  dragPill?: DragPill | null;
  inputRef?: Ref<HTMLDivElement>;
};

/**
 * 모아냥 서비스 화면 (데스크톱 앱 스튜디오의 기본 창 크기 1336 × 824, 앱의 1rem = 여기 16px).
 * 모양은 desktop 저장소의 App·CalendarView·CalendarSidePanel·CapturePanel을 따릅니다.
 * 히어로와 체험 패널이 함께 쓰며, 상태는 각자 props로 넘깁니다.
 */
export const MoaNyangApp = forwardRef<HTMLDivElement, MoaNyangAppProps>(function MoaNyangApp(
  {
    count,
    inputText,
    catMood = 'default',
    feedPressed,
    inputActive,
    inputHint,
    day23Event,
    day23Kind,
    list,
    dragPill,
    inputRef,
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className="relative h-[824px] w-[1336px] overflow-hidden rounded-[16px] bg-gray-g20 text-gray-g100 shadow-[0_18px_40px_rgba(0,0,0,0.12)] select-none"
      aria-hidden="true"
    >
      <div className="absolute inset-x-0 top-0 flex h-[52px] items-center justify-center bg-main-black">
        <img src={appLogo} width={92} height={20} alt="" />
        <div className="absolute top-4 right-7 flex gap-4">
          <img src={iconMinus} width={20} height={20} alt="" />
          <img src={iconX} width={20} height={20} alt="" />
        </div>
      </div>

      <div className="absolute top-[76px] left-7 flex items-center gap-4">
        <span className="text-[24px] leading-[27px] font-semibold text-[#000]">2026년 10월</span>
        <span className="flex items-center gap-1">
          <span className={clsx(NAV_BTN, 'w-7')}>
            <img src={chevronLeft} width={20} height={20} alt="" />
          </span>
          <span className={clsx(NAV_BTN, 'px-2 text-[16px] font-semibold text-gray-g80')}>오늘</span>
          <span className={clsx(NAV_BTN, 'w-7')}>
            <img src={chevronRight} width={20} height={20} alt="" />
          </span>
        </span>
      </div>

      <div className="absolute top-[124px] left-7">
        <Calendar day23Event={day23Event} day23Kind={day23Kind} />
      </div>

      {/* 오른쪽 패널: 말풍선·고양이 → 먹이 칸 → 목록. 먹이 칸이 길어지면 아래가 함께 밀립니다 */}
      <div className="absolute top-[76px] left-[918px] flex w-[390px] flex-col">
        <div className="relative mt-0.5 h-[59px] shrink-0">
          <img className="absolute -top-px -left-px max-w-none" src={speechBubble} width={278.53} height={61} alt="" />
          <p className="absolute top-5 left-[35px] text-[16px] leading-[19px] font-medium whitespace-nowrap text-gray-g90">
            집사, 오늘도 할 일이 많냥? <Paws />
          </p>
          {/* 고양이는 먹이 칸 위로 살짝 내려와 겹칩니다 */}
          <div className="absolute -top-4 right-2.5 z-2 aspect-[309/302] w-[103px]">
            <CatFace mood={catMood} />
          </div>
        </div>

        <div
          ref={inputRef}
          className={clsx(
            'relative mt-3.5 flex flex-col gap-3 rounded-[8px] border px-2.5 pt-8 pb-3 shadow-[0_2px_4px_2px_rgba(42,42,42,0.05)] transition-[border-color,background-color] duration-150 ease-[ease]',
            inputActive ? 'border-dashed border-gray-g50 bg-gray-g30' : 'border-transparent bg-gray-g00',
            inputHint && !inputActive && 'outline-2 outline-offset-4 outline-accent-default outline-dashed',
          )}
        >
          <div
            className={clsx(
              'relative min-h-[54px] border-b pb-[31px]',
              inputActive ? 'border-transparent' : 'border-gray-g40',
            )}
          >
            <AnimatePresence initial={false}>
              {inputText && !inputActive ? (
                <motion.p
                  key="text"
                  // 카톡 글이 한 줄에 딱 걸쳐서, 브라우저마다 줄 수가 달라지지 않도록 폭을 조금 줄여 늘 두 줄로 둡니다
                  className={clsx(INPUT_LINE_TEXT, 'max-w-[340px] text-wrap text-gray-g100')}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                >
                  {inputText}
                </motion.p>
              ) : (
                <motion.p
                  key="placeholder"
                  className={clsx(INPUT_LINE_TEXT, 'absolute inset-x-0 top-0 text-center text-gray-g60')}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                >
                  {inputActive ? '여기에 놓아 주세요' : '메세지를 붙여넣고 Ctrl + Enter로 먹이 주기'}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <span
            className={clsx(
              'self-end rounded-[6px] bg-main-black px-2 py-1 text-[14px] leading-[22px] font-medium text-gray-g00 transition-transform duration-[120ms] ease-[ease]',
              feedPressed && '[transform:scale(0.92)]',
            )}
          >
            먹이주기
          </span>
        </div>

        <div className="mt-[22px] flex h-6 items-center gap-2">
          <span className="text-[20px] font-semibold text-gray-g100">한 번 더 확인해 주세요</span>
          <motion.span
            key={count}
            className="inline-block text-[18px] font-medium text-gray-g70"
            initial={{ y: -4, opacity: 0.4 }}
            animate={{ y: 0, opacity: 1 }}
          >
            {count}
          </motion.span>
        </div>

        <div className="mt-4 flex flex-col gap-4">{list}</div>
      </div>

      {dragPill && (
        <div
          className="pointer-events-none absolute z-3 w-[260px] truncate rounded-[6px] border border-main-blue bg-gray-g00 px-2.5 py-1.5 text-[14px] leading-[17px] shadow-[0_6px_16px_rgba(0,0,0,0.15)]"
          style={{ left: dragPill.x, top: dragPill.y }}
        >
          블록: {dragPill.title}
        </div>
      )}
    </div>
  );
});

/** 한 발 모양 (가운데 발바닥 + 발가락 넷). 원점이 발 가운데 */
const PAW = (
  <>
    <ellipse cx="0" cy="1.3" rx="1.85" ry="1.45" />
    <ellipse cx="-2.05" cy="-0.75" rx="0.7" ry="0.9" />
    <ellipse cx="-0.75" cy="-1.95" rx="0.7" ry="0.9" />
    <ellipse cx="0.75" cy="-1.95" rx="0.7" ry="0.9" />
    <ellipse cx="2.05" cy="-0.75" rx="0.7" ry="0.9" />
  </>
);

/** 말풍선 끝의 발자국 둘. 이모지는 OS마다 다르게 보여서 앱과 같은 그림으로 그립니다 */
function Paws() {
  return (
    <svg className="inline-block size-[1em] align-[-0.125em]" viewBox="0 0 16 16" fill="currentColor">
      <g transform="translate(4.4 4.6) rotate(-18) scale(1.3)">{PAW}</g>
      <g transform="translate(11.6 11.6) rotate(-18) scale(1.3)">{PAW}</g>
    </svg>
  );
}

/** 히어로·체험 연출에서 쓰는 지점들 (서비스 화면 기준 좌표). 따로 적지 않은 것은 먹이 칸이 비어 있을 때의 위치 */
export const APP_POINTS = {
  input: { x: 918, y: 151, w: 390, h: 142 },
  inputText: { x: 1040, y: 195 },
  /** 붙여넣은 글이 두 줄일 때의 '먹이주기' 버튼 가운데 */
  feedBtn: { x: 1265, y: 287 },
  listTop: { x: 918, y: 355 },
  cardHeight: 48,
  cardGap: 16,
  /** 카드 안에서 제목이 시작하는 곳 — 끄는 제목(dragPill)이 여기서 출발합니다 */
  cardTitle: { x: 48, y: 12 },
  day23: { x: 648, y: 538 },
} as const;
