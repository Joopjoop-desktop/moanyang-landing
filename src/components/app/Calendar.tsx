import { memo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import catDefault from '../../assets/figma/chip-cat-default.svg';
import catDone from '../../assets/figma/chip-cat-done.svg';
import catNoTask from '../../assets/figma/chip-cat-no-task.svg';
import catNoDate from '../../assets/figma/chip-cat-no-date.svg';
import clsx from 'clsx';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 2026년 10월: 1일이 목요일. 앞의 네 칸은 9월 27–30일 */
const CELLS: { day: number; muted?: boolean }[] = [
  ...[27, 28, 29, 30].map((day) => ({ day, muted: true })),
  ...Array.from({ length: 31 }, (_, i) => ({ day: i + 1 })),
];

/** 데모 속 '오늘' */
const TODAY = 17;

/**
 * Figma Component 23 일정 칩
 *   todo   — 할 일과 날짜가 모두 있는 일정 (검정)
 *   done   — 끝낸 일 (회색 + 취소선)
 *   noTask — 할 일이 없는 일정 (파란 점선)
 *   noDate — 날짜가 없는 일정 (빨간 점선)
 */
export type EventKind = 'todo' | 'done' | 'noTask' | 'noDate';

const CHIP_SHADOW = 'shadow-[0_2px_6px_rgba(42,42,42,0.1)]';
/** 점선 테두리는 칸 크기가 바뀌지 않도록 안쪽 outline으로 그립니다 */
const CHIP_DASHED = 'bg-gray-g00 outline-1 -outline-offset-1 outline-dashed';

const CHIP: Record<EventKind, { className: string; icon: string }> = {
  todo: { className: clsx(CHIP_SHADOW, 'bg-main-black text-gray-g00'), icon: catDefault },
  done: { className: clsx(CHIP_SHADOW, 'bg-gray-g40 text-gray-g60 line-through'), icon: catDone },
  noTask: { className: clsx(CHIP_DASHED, 'text-gray-g100 outline-main-blue'), icon: catNoTask },
  noDate: { className: clsx(CHIP_DASHED, 'text-gray-g100 outline-main-red'), icon: catNoDate },
};

/** 요일·날짜 글자색 */
const SUN = 'text-main-red';
const SAT = 'text-main-blue';

type CalendarProps = {
  /** 23일에 올라갈 일정 이름. 없으면 비어 있음 */
  day23Event?: string | null;
  day23Kind?: EventKind;
};

function EventChip({ title, kind = 'todo' }: { title: string; kind?: EventKind }) {
  const { className, icon } = CHIP[kind];
  return (
    // Figma Component 23 (116 × 32)
    <span
      className={clsx(
        'flex w-full items-center gap-1 rounded-[6px] px-1 py-2 text-[12px] leading-[normal] font-medium transition-[background-color,color,outline-color] duration-300 ease-[ease]',
        className,
      )}
    >
      <img className="shrink-0" src={icon} width={16} height={16} alt="" />
      <span className="max-w-[112px] truncate">{title}</span>
    </span>
  );
}

/** Figma Main2_1 캘린더 (기준 868 × 647) */
export const Calendar = memo(function Calendar({ day23Event, day23Kind = 'todo' }: CalendarProps) {
  return (
    <div className="w-[868px]">
      <div
        className="mb-2 grid h-[19px] grid-cols-[repeat(7,124px)] text-center text-[16px] leading-[19px] font-semibold text-gray-g90"
        aria-hidden="true"
      >
        {WEEKDAYS.map((w, i) => (
          <span key={w} className={i === 0 ? SUN : i === 6 ? SAT : undefined}>
            {w}
          </span>
        ))}
      </div>
      <div className="grid auto-rows-[124px] grid-cols-[repeat(7,124px)] overflow-hidden rounded-[12px] shadow-[0_2px_6px_rgba(42,42,42,0.1)]">
        {CELLS.map(({ day, muted }, i) => {
          const col = i % 7;
          const tone = muted
            ? 'text-gray-g50'
            : day === TODAY
              ? 'bg-main-black text-gray-g00'
              : col === 0
                ? SUN
                : col === 6
                  ? SAT
                  : 'text-gray-g100';
          return (
            <div
              key={`${muted ? 'p' : 'c'}${day}`}
              className={clsx('flex flex-col items-start gap-2 px-1 py-2.5', muted ? 'bg-gray-g30' : 'bg-gray-g00')}
            >
              {/* Figma Date: 24px 원. 오늘은 검정 원 */}
              <span
                className={clsx(
                  'ml-1.5 flex size-6 items-center justify-center rounded-[28px] text-[16px] leading-[22px]',
                  tone,
                )}
              >
                {day}
              </span>
              {!muted && day === TODAY && (
                <div className="flex w-full flex-col gap-1.5">
                  <EventChip title="해야 할 일" />
                  <EventChip title="다 끝낸 일" kind="done" />
                </div>
              )}
              {!muted && day === 23 && (
                <div className="flex w-full flex-col gap-1.5">
                  <AnimatePresence>
                    {day23Event && (
                      <motion.span
                        key="event"
                        initial={{ opacity: 0, y: -6, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <EventChip title={day23Event} kind={day23Kind} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});
