import { forwardRef, type ReactNode, type Ref } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, type EventKind } from './Calendar';
import { CatFace, type CatMood } from './CatFace';
import iconX from '../../assets/figma/icon-x.svg';
import logoLettering from '../../assets/figma/logo-lettering-white.png';
import chevronLeft from '../../assets/figma/chevron-left.svg';
import chevronRight from '../../assets/figma/chevron-right.svg';
import clsx from 'clsx';

/** 달 이동·오늘 버튼 */
const NAV_BTN =
  'inline-flex h-7 items-center justify-center rounded-[4px] bg-gray-g20 drop-shadow-[0_2px_2px_rgba(42,42,42,0.15)]';
/** 입력창 안 글자 (안내 문구·붙여넣은 글) */
const INPUT_LINE_TEXT = 'min-h-[22px] text-center text-[16px] leading-[22px]';

export const APP_WIDTH = 1336;
export const APP_HEIGHT = 824;

type MoaNyangAppProps = {
  /** '채워 주세요' 개수 */
  count: number;
  /** 입력창에 들어 있는 글 */
  inputText?: string;
  /** 캐릭터 표정 (기본: start) */
  catMood?: CatMood;
  /** 먹이주기 버튼이 눌린 순간 */
  feedPressed?: boolean;
  /** 입력창 위로 무언가를 끌고 와서 놓을 수 있는 상태 */
  inputActive?: boolean;
  /** 무언가를 잡고 있는 동안 '여기에 놓으세요' 표시 */
  inputHint?: boolean;
  day23Event?: string | null;
  /** 23일 일정 칩 모양 (기본: 할 일과 날짜가 모두 있는 일정) */
  day23Kind?: EventKind;
  /** '채워 주세요' 목록 (카드들) */
  list?: ReactNode;
  inputRef?: Ref<HTMLDivElement>;
};

/**
 * 모아냥 서비스 화면 (Figma Main2_2, 기준 1336 × 824).
 * 히어로와 체험 패널이 함께 쓰며, 상태는 각자 props로 넘깁니다.
 */
export const MoaNyangApp = forwardRef<HTMLDivElement, MoaNyangAppProps>(function MoaNyangApp(
  { count, inputText, catMood = 'start', feedPressed, inputActive, inputHint, day23Event, day23Kind, list, inputRef },
  ref,
) {
  return (
    // Figma Main2_2 — 모든 좌표는 1336 × 824 기준
    <div
      ref={ref}
      className="relative h-[824px] w-[1336px] overflow-hidden rounded-[16px] bg-gray-g20 text-gray-g100 shadow-[0_18px_40px_rgba(0,0,0,0.12)] select-none"
      aria-hidden="true"
    >
      <div className="absolute inset-x-0 top-0 flex h-[52px] items-center justify-center bg-main-black">
        {/* Figma 255:7421 (107.61 × 28.04) — 제목 막대와 같은 배경색으로 내보낸 이미지 */}
        <img className="h-[28.04px] w-[107.61px]" src={logoLettering} width={108} height={28} alt="" />
        <img className="absolute top-4 right-7" src={iconX} width={20} height={20} alt="" />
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

      <div className="absolute top-[78px] left-[918px] flex items-center gap-2">
        <span className="text-[24px] leading-[25px] font-semibold">채워 주세요</span>
        <motion.span
          key={count}
          className="inline-block text-[18px] font-medium"
          initial={{ y: -4, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {count}
        </motion.span>
      </div>

      {/* 새 캐릭터 (Figma Character, 76 × 74.24) — 앞발이 입력창 위에 걸치도록 입력창보다 위에 그립니다 */}
      <div className="absolute top-[55px] left-[1222px] z-1 h-[74.24px] w-[76px]">
        <CatFace mood={catMood} />
      </div>

      <div
        ref={inputRef}
        className={clsx(
          'absolute top-[124px] left-[918px] flex min-h-[140px] w-[390px] flex-col items-end gap-3 rounded-[8px] bg-gray-g00 px-2.5 pt-8 pb-3 shadow-[0_2px_6px_rgba(42,42,42,0.1)] outline-3 transition-[outline-color,box-shadow] duration-200 ease-[ease]',
          inputActive
            ? // 위에 올라왔을 때: 검은 실선
              'outline-offset-0 outline-main-black outline-solid'
            : inputHint
              ? // 잡고 있는 동안: 놓을 곳을 점선으로 표시
                'outline-offset-4 outline-main-black outline-dashed'
              : 'outline-transparent outline-solid',
        )}
      >
        <AnimatePresence>
          {(inputHint || inputActive) && (
            <motion.span
              className="pointer-events-none absolute top-[-42px] left-1/2 rounded-[6px] bg-main-black px-3 py-[5px] text-[15px] font-semibold whitespace-nowrap text-gray-g00"
              initial={{ opacity: 0, y: 6, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, x: '-50%' }}
              transition={{ duration: 0.18 }}
            >
              {inputActive ? '놓으면 바로 정리돼요' : '여기에 놓으세요'}
            </motion.span>
          )}
        </AnimatePresence>
        <div className="flex w-full flex-col gap-8">
          <AnimatePresence mode="wait" initial={false}>
            {inputText ? (
              <motion.p
                key="text"
                className={clsx(INPUT_LINE_TEXT, 'text-[#000]')}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                transition={{ duration: 0.25 }}
              >
                {inputText}
              </motion.p>
            ) : (
              <motion.p
                key="placeholder"
                className={clsx(INPUT_LINE_TEXT, 'text-gray-g60')}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                메세지를 붙여넣고 Ctrl + Enter로 먹이 주기
              </motion.p>
            )}
          </AnimatePresence>
          <div className="h-px bg-gray-g40" />
        </div>
        <span
          className={clsx(
            'rounded-[6px] bg-main-black px-2 py-1 text-[14px] leading-[22px] font-medium text-gray-g00 transition-transform duration-[120ms] ease-[ease]',
            feedPressed && '[transform:scale(0.92)]',
          )}
        >
          먹이주기
        </span>
      </div>

      <div className="absolute top-[292px] left-[918px] flex w-[390px] flex-col gap-[17px]">{list}</div>
    </div>
  );
});

/** 히어로 연출에서 커서가 향할 지점들 (서비스 화면 기준 좌표) */
export const APP_POINTS = {
  input: { x: 918, y: 124, w: 390, h: 140 },
  inputText: { x: 1113, y: 170 },
  feedBtn: { x: 1265, y: 237 },
  listTop: { x: 918, y: 292 },
  cardHeight: 72,
  cardGap: 17,
  day23: { x: 648, y: 523 },
} as const;
