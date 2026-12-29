import { forwardRef, useRef, type HTMLAttributes } from 'react';
import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react';
import { tagLabel, type Task } from '../../data/demo';
import chevronDown from '../../assets/figma/app-chevron-down.svg';
import plus from '../../assets/figma/app-plus.svg';
import clsx from 'clsx';

type TaskCardProps = {
  task: Task;
  /** 펼친 상태 (합친 카드) */
  expanded?: boolean;
  /** 다른 카드를 받는 중 — 파란 테두리 */
  receiving?: boolean;
  /** 다른 카드를 잡고 있는 동안 놓을 곳으로 표시 — 분홍 점선 (앱에는 없는 체험용 안내) */
  dropHint?: boolean;
  /** 펼친 내용 중 앞에서부터 몇 개를 보여줄지 (채워지는 연출용) */
  filledCount?: number;
  /**
   * md: 서비스 화면 크기 (390px 기준, 축소된 화면 안에서 사용)
   * sm: 소개 섹션용 작은 카드 — 줄이지 않고 실제 글자 크기(제목 13px, 태그 11px)로 그립니다
   */
  size?: 'md' | 'sm';
  className?: string;
} & Omit<HTMLMotionProps<'div'>, 'children'> &
  Pick<HTMLAttributes<HTMLDivElement>, 'aria-label'>;

/** '한 번 더 확인해 주세요' 목록의 카드 (기준 크기 390px). 모양은 desktop 저장소의 BlockRow·BlockCard를 따릅니다 */
export const TaskCard = forwardRef<HTMLDivElement, TaskCardProps>(function TaskCard(
  { task, expanded, receiving, dropHint, filledCount, size = 'md', className, transition, ...motionProps },
  ref,
) {
  const fields = task.fields ?? [];
  const visibleCount = filledCount ?? fields.length;
  // 처음부터 펼친 채로 그려진 카드(소개 섹션)는 내용 등장 연출을 생략합니다
  const bornExpanded = useRef(expanded);
  /*
   * sm: 소개 섹션용 작은 카드 — 축소(scale)하지 않고 실제 크기로 그려서, 주변 글자(12.5px)와 크기를 맞춥니다.
   * 제목 13px · 태그/시각 11px · 펼친 항목 12/13px. 아래 pick(md, sm)으로 두 크기의 값을 고릅니다.
   */
  const sm = size === 'sm';
  const pick = (md: string, small: string) => (sm ? small : md);
  const button = clsx(
    'bg-main-black font-medium text-gray-g00',
    pick(
      'rounded-[6px] border border-main-black px-2 py-1 text-[14px] leading-[22px]',
      'rounded-[5px] px-1.5 py-0.5 text-[11px] leading-[18px]',
    ),
  );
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
        'relative bg-gray-g00 outline-2 transition-[outline-color,box-shadow] duration-200 ease-[ease]',
        pick('w-[390px] rounded-[8px]', 'w-full rounded-[7px]'),
        // 작은 카드는 흰 바탕 위에 놓여서 그림자를 조금 더 진하게 둡니다
        sm ? 'shadow-[0_1px_8px_1px_rgba(42,42,42,0.1)]' : 'shadow-[0_2px_4px_rgba(42,42,42,0.05)]',
        receiving
          ? '-outline-offset-2 outline-main-blue outline-solid'
          : dropHint
            ? 'outline-offset-4 outline-accent-default outline-dashed'
            : '-outline-offset-2 outline-transparent outline-solid',
        className,
      )}
      {...motionProps}
      transition={transition}
    >
      <div className={clsx('flex items-start', pick('gap-4 p-3', 'gap-2.5 px-2.5 py-2'))}>
        {/* 체크박스: 22px 칸을 그리고 자리는 20px만 차지합니다 */}
        <span
          className={clsx(
            'shrink-0 shadow-[inset_0_0_0_1px_var(--color-gray-g50)]',
            pick('-m-px mt-px size-[22px] rounded-[5px]', 'mt-0.5 size-3.5 rounded-[3px]'),
          )}
        />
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
              className={clsx(
                'shrink-0 transition-transform duration-[220ms] ease-out motion-reduce:transition-none',
                sm && 'size-3.5',
                expanded && 'rotate-180',
              )}
              src={chevronDown}
              width={20}
              height={20}
              alt=""
            />
          </div>
          {/* 시각은 펼쳤을 때만 보입니다 */}
          {expanded && (
            <p className={clsx('text-gray-g70', pick('text-[12px] leading-[24px]', 'text-[11px] leading-[16px]'))}>
              {task.time}
            </p>
          )}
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
            <>
              <div
                className={clsx('flex flex-col items-start', pick('gap-3 px-[50px] py-2', 'gap-1.5 px-[34px] py-1'))}
              >
                <dl className={clsx('m-0 flex flex-col self-stretch', pick('gap-3', 'gap-1.5'))}>
                  {fields.map((f, i) => {
                    const shown = i < visibleCount;
                    return (
                      <motion.div
                        key={f.label}
                        className={clsx(
                          'grid items-baseline',
                          pick('grid-cols-[52px_1fr] pt-0.5 leading-[22px]', 'grid-cols-[38px_1fr] leading-[18px]'),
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
                    'inline-flex items-center rounded-[20px] border border-gray-g40 font-medium text-gray-g70',
                    pick('px-2 text-[14px] leading-[22px]', 'px-1.5 text-[11px] leading-[18px]'),
                  )}
                  aria-hidden="true"
                >
                  추가
                  <img className={clsx(sm && 'size-[13px]')} src={plus} width={20} height={20} alt="" />
                </span>
              </div>
              <div
                className={clsx(
                  'flex justify-end border-t border-gray-g40',
                  pick('mx-[13px] mt-1 mb-3 gap-3 pt-3', 'mx-2.5 mt-0.5 mb-2 gap-1.5 pt-2'),
                )}
                aria-hidden="true"
              >
                <span className={button}>삭제하기</span>
                <span className={button}>저장하기</span>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
});
