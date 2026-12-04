import { forwardRef, useRef, type HTMLAttributes } from 'react';
import { AnimatePresence, motion, type HTMLMotionProps, type MotionStyle } from 'motion/react';
import { tagLabel, type Task } from '../../data/demo';
import checkbox from '../../assets/figma/app-checkbox.svg';
import chevronDown from '../../assets/figma/app-chevron-down.svg';
import chevronUp from '../../assets/figma/app-chevron-up.svg';
import plus from '../../assets/figma/app-plus.svg';
import clsx from 'clsx';

type TaskCardProps = {
  task: Task;
  /** 펼친 상태 (합친 카드) */
  expanded?: boolean;
  /** 다른 카드를 받는 중 — 검정 테두리 */
  receiving?: boolean;
  /** 끌고 있는 카드 — 떠 있는 그림자 */
  lifted?: boolean;
  /** 다른 카드를 잡고 있는 동안 놓을 곳으로 표시 — 점선 테두리 */
  dropHint?: boolean;
  /** 카드 위에 띄우는 안내 문구 (예: '여기에 놓으세요') */
  dropLabel?: string;
  /** 펼친 내용 중 앞에서부터 몇 개를 보여줄지 (채워지는 연출용) */
  filledCount?: number;
  /**
   * md: 서비스 화면 크기 (390px 기준, 축소된 화면 안에서 사용)
   * sm: 소개 섹션용 작은 카드 — 줄이지 않고 실제 글자 크기(제목 13px, 태그 11px)로 그립니다
   */
  size?: 'md' | 'sm';
  style?: MotionStyle;
  className?: string;
} & Omit<HTMLMotionProps<'div'>, 'children' | 'style'> &
  Pick<HTMLAttributes<HTMLDivElement>, 'aria-label'>;

/** Figma Main2_2 '채워 주세요' 목록의 카드 (기준 크기 390px) */
export const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(function TaskCard(
  {
    task,
    expanded,
    receiving,
    lifted,
    dropHint,
    dropLabel,
    filledCount,
    size = 'md',
    style,
    className,
    transition,
    ...motionProps
  },
  ref,
) {
  const fields = task.fields ?? [];
  const visibleCount = filledCount ?? fields.length;
  // 처음부터 펼친 채로 그려진 카드(소개 섹션)는 내용 등장 연출을 생략합니다
  const bornExpanded = useRef(expanded);
  /*
   * sm: 소개 섹션용 작은 카드 — 축소(scale)하지 않고 실제 크기로 그려서, 주변 글자(12.5px)와 크기를 맞춥니다.
   * 제목 13px · 태그/시간 11px · 펼친 항목 12/13px. 아래 pick(md, sm)으로 두 크기의 값을 고릅니다.
   */
  const sm = size === 'sm';
  const pick = (md: string, small: string) => (sm ? small : md);
  const tag = pick('px-2 text-[12px] leading-[24px]', 'px-1.5 text-[11px] leading-[18px]');

  /*
   * 주의: 이 카드는 transform: scale로 축소된 화면 안에서 쓰입니다.
   * Motion의 layout 애니메이션은 조상의 scale을 고려하지 못해 위치가 튕기므로 쓰지 않고,
   * 펼침은 CSS grid 높이 전환으로 처리합니다.
   */
  return (
    <motion.div
      ref={ref}
      className={clsx(
        // 기준 크기: Figma Main2_2 (서비스 화면 1336px)
        'relative bg-gray-g00 outline-2 transition-[outline-color,box-shadow] duration-200 ease-[ease]',
        pick('w-[390px] rounded-[8px]', 'w-full rounded-[7px]'),
        sm
          ? 'shadow-[0_1px_8px_1px_rgba(42,42,42,0.1)]'
          : lifted
            ? 'shadow-[0_14px_30px_rgba(0,0,0,0.18)]'
            : 'shadow-[0_2px_12px_2px_rgba(42,42,42,0.1)]',
        lifted && 'z-2',
        receiving
          ? // 위에 올라왔을 때: 실선
            '-outline-offset-2 outline-main-black outline-solid'
          : dropHint
            ? // 다른 카드를 잡고 있는 동안: 놓을 곳을 점선으로
              'outline-offset-4 outline-main-black outline-dashed'
            : '-outline-offset-2 outline-transparent outline-solid',
        className,
      )}
      style={style}
      {...motionProps}
      transition={transition}
    >
      <AnimatePresence>
        {dropLabel && (
          <motion.span
            key="drop-label"
            className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-3 rounded-[6px] bg-main-black px-3 py-[5px] text-[15px] font-semibold whitespace-nowrap text-gray-g00"
            initial={{ opacity: 0, y: 6, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, x: '-50%' }}
            transition={{ duration: 0.18 }}
          >
            {dropLabel}
          </motion.span>
        )}
      </AnimatePresence>
      <div className={clsx('flex items-start', pick('gap-4 p-3', 'gap-2.5 px-2.5 py-2'))}>
        <img className={clsx('mt-0.5 shrink-0', sm && 'size-3.5')} src={checkbox} width={20} height={20} alt="" />
        <div className="min-w-0 flex-1">
          <div className={clsx('flex items-center justify-between', pick('gap-2', 'gap-1.5'))}>
            <div className={clsx('flex min-w-0 items-center', pick('gap-2', 'gap-1.5'))}>
              <p
                className={clsx(
                  'truncate font-semibold text-gray-g90',
                  pick(
                    'max-w-[223px] text-[18px] leading-[24px]',
                    'min-w-0 flex-[0_1_auto] text-[13px] leading-[18px]',
                  ),
                )}
              >
                {task.title}
              </p>
              <AnimatePresence initial={false}>
                {task.tags.map((t) => (
                  <motion.span
                    key={t}
                    className={clsx(
                      'shrink-0 rounded-[20px] font-medium whitespace-nowrap',
                      tag,
                      t === 'no-date' ? 'bg-demo-tag-red-bg text-main-red' : 'bg-demo-tag-blue-bg text-main-blue',
                    )}
                    exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
                  >
                    {tagLabel[t]}
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
            <img
              className={clsx(sm && 'size-3.5 shrink-0')}
              src={expanded ? chevronUp : chevronDown}
              width={20}
              height={20}
              alt=""
            />
          </div>
          <p
            className={clsx(
              pick('text-[12px] leading-[24px]', 'text-[11px] leading-[16px]'),
              expanded ? 'text-gray-g70' : 'text-gray-g50',
            )}
          >
            {task.time}
          </p>
        </div>
      </div>

      {/* 접힌 카드에도 자리를 만들어 두어야 펼칠 때 높이 전환이 일어납니다 */}
      {/* 펼침: 0fr → 1fr 높이 전환 */}
      <div
        className={clsx(
          'grid transition-[grid-template-rows] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {expanded && fields.length > 0 && (
            <div className={clsx('flex flex-col items-end', pick('gap-3 px-2.5 pb-3', 'gap-2 px-2 pb-2'))}>
              <dl className={clsx('m-0 flex flex-col self-stretch', pick('gap-3 px-[30px] pt-2', 'gap-1.5 px-4 pt-1'))}>
                {fields.map((f, i) => {
                  const shown = i < visibleCount;
                  return (
                    <motion.div
                      key={f.label}
                      className={clsx(
                        'grid items-center',
                        pick('grid-cols-[52px_1fr] leading-[22px]', 'grid-cols-[42px_1fr] leading-[18px]'),
                      )}
                      initial={bornExpanded.current ? false : { opacity: 0, x: -6 }}
                      animate={{ opacity: shown ? 1 : 0, x: shown ? 0 : -6 }}
                      // 한꺼번에 채울 때는 위에서부터 차례로 나타납니다
                      transition={{ duration: 0.3, delay: filledCount === undefined ? 0.15 + i * 0.12 : 0 }}
                    >
                      <dt className={clsx('text-gray-g70', pick('text-[16px]', 'text-[12px]'))}>{f.label}</dt>
                      <dd className={clsx('m-0 font-medium text-gray-g100', pick('text-[18px]', 'text-[13px]'))}>
                        {f.value}
                      </dd>
                    </motion.div>
                  );
                })}
              </dl>
              <span
                className={clsx(
                  'inline-flex items-center self-start rounded-[20px] border border-gray-g40 font-medium text-gray-g70',
                  pick('ml-[30px] px-2 text-[14px] leading-[22px]', 'ml-4 px-1.5 text-[11px] leading-[18px]'),
                )}
                aria-hidden="true"
              >
                추가
                <img className={clsx(sm && 'size-[13px]')} src={plus} width={20} height={20} alt="" />
              </span>
              <div className={clsx('h-px self-stretch bg-gray-g40', pick('mx-[3px]', 'mx-0.5'))} />
              <span
                className={clsx(
                  'bg-main-black font-medium text-gray-g00',
                  pick(
                    'rounded-[6px] px-2 py-1 text-[14px] leading-[22px]',
                    'rounded-[5px] px-1.5 py-0.5 text-[11px] leading-[18px]',
                  ),
                )}
                aria-hidden="true"
              >
                삭제하기
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});
