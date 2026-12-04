import { useEffect, useReducer, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Button } from '../../components/Button';
import { Scaled } from '../../components/Scaled';
import { MoaNyangApp, APP_HEIGHT, APP_WIDTH } from '../../components/app/MoaNyangApp';
import { TaskCard } from '../../components/app/TaskCard';
import type { CatMood } from '../../components/app/CatFace';
import { chat, eventTitle, mail, mergedTask, taskFromChat, taskFromMail } from '../../data/demo';
import { trackMergeComplete, trackTryStart } from '../../lib/analytics';
import { useMedia } from '../../lib/useMedia';
import {
  NEXT_TEXT,
  NEXT_TEXT_TOUCH,
  STEP_LABELS,
  initialTryState,
  inputTextOf,
  tryReducer,
  type Method,
} from './tryReducer';
import { useDragToTarget } from './useDragToTarget';
import mailIcon from '../../assets/figma/icon-mail-15.svg';
import chatIcon from '../../assets/figma/icon-chat-15.svg';
import clsx from 'clsx';

/** 지금 눌러야 할 버튼 — 분홍 링이 천천히 퍼졌다 사라지기를 3번 하고 멈춤 (동작 줄이기면 링만 표시) */
const NUDGE =
  'animate-[nudgeRing_1.6s_ease-out_0.4s_3] motion-reduce:animate-none motion-reduce:shadow-[0_0_0_3px_var(--color-accent-mark)]';
/** 마우스에서는 보이지 않다가, 키보드로 포커스하면 나타나는 버튼 */
const KEYBOARD_ONLY = 'not-focus-visible:sr-only';
/** 받은 메시지 카드 공통 */
const MESSAGE =
  'relative flex flex-col gap-2 rounded-[12px] border bg-bg-surface p-3.5 transition-[opacity,border-color,box-shadow] duration-[250ms,250ms,200ms] ease-[ease] motion-reduce:transition-none';
/** 지금 할 차례인 메시지 — 분홍 번짐 + 부드러운 그림자로 띄워 보이게 */
const MESSAGE_ACTIVE =
  'border-accent-default shadow-[0_0_0_4px_var(--color-accent-mark),0_10px_24px_color-mix(in_srgb,var(--color-accent-strong)_14%,transparent)]';
const MESSAGE_META = 'flex items-center justify-between gap-2 text-[12px] text-text-secondary';
const MESSAGE_SOURCE = 'flex min-w-0 items-center gap-[5px]';
const MESSAGE_SOURCE_NAME = 'mr-[3px] font-bold text-text-primary';
const MESSAGE_TIME = 'shrink-0 text-[11px] font-medium';
const MESSAGE_BODY = 'text-[13.5px] leading-[1.6] text-text-body';
const MESSAGE_ACTION = 'flex items-center gap-2.5 pt-1';
/** 서비스 화면 액자 */
const PREVIEW_FRAME = 'rounded-[9px] shadow-[0_9px_20px_rgba(0,0,0,0.12)]';

const FEED_MS = 900;
/** 끌어다 놓은 뒤 고양이가 웃는 시간 (카드는 이미 생긴 상태) */
const EAT_MS = 700;
const MERGE_MS = 1700;

/** 끄는 동안에는 커서를 바로 따라가고, 놓으면 제자리로 부드럽게 돌아갑니다 */
const followPointer = (dragging: boolean) =>
  dragging
    ? { x: { duration: 0 }, y: { duration: 0 } }
    : ({
        x: { type: 'spring', stiffness: 500, damping: 34 },
        y: { type: 'spring', stiffness: 500, damping: 34 },
      } as const);

/** 좁은 화면에서는 서비스 화면 중 '채워 주세요' 영역만 크게 보여줍니다 */
const MOBILE_CROP = { x: 896, y: 56, w: 432, h: 470 };

/**
 * 데스크톱에서는 캘린더 오른쪽 세 칸(목·금·토 — 17일, 23일 포함)과 '채워 주세요' 영역만 잘라
 * 크게 보여줍니다. 전체를 넣으면 0.55배로 줄어 글자가 너무 작아지기 때문입니다 (이 크롭은 약 0.9배).
 */
const DESKTOP_CROP = { x: 512, y: 52, w: 824, h: 720 };

export function TryPanel() {
  const [state, dispatch] = useReducer(tryReducer, initialTryState);
  const reduceMotion = useReducedMotion() ?? false;
  const narrow = useMedia('(max-width: 768px)');
  // 마우스가 없는 기기(터치)에서는 버튼으로만 진행합니다
  const touchOnly = useMedia('(hover: none) and (pointer: coarse)');
  const inputRef = useRef<HTMLDivElement>(null);
  const cardARef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const resetFocusRef = useRef(false);

  const { step, phase } = state;
  const busy = phase !== 'idle';

  // 단계 사이 연출이 끝나면 다음 단계로 넘어갑니다
  useEffect(() => {
    if (phase === 'idle') return;
    const ms = reduceMotion ? 250 : phase === 'feeding' ? FEED_MS : phase === 'eating' ? EAT_MS : MERGE_MS;
    const id = window.setTimeout(() => dispatch({ type: 'settle' }), ms);
    return () => window.clearTimeout(id);
  }, [phase, reduceMotion]);

  // '다시 해보기' 뒤에는 안내 문구로 포커스를 옮깁니다 (눌렀던 버튼이 사라지므로)
  useEffect(() => {
    if (resetFocusRef.current && step === 0) {
      resetFocusRef.current = false;
      statusRef.current?.focus();
    }
  }, [step, state.round]);

  const insertMail = (method: Method) => {
    if (step !== 0 || busy) return;
    dispatch({ type: 'insertMail', method });
    trackTryStart(method);
  };

  const pasteChat = () => {
    if (step !== 1 || busy) return;
    dispatch({ type: 'pasteChat' });
  };

  const merge = (method: Method) => {
    if (step !== 2 || busy) return;
    dispatch({ type: 'merge' });
    trackMergeComplete(method);
  };

  const reset = () => {
    resetFocusRef.current = true;
    dispatch({ type: 'reset' });
  };

  const mailDrag = useDragToTarget({
    enabled: step === 0 && !busy,
    targetRef: inputRef,
    onDrop: () => insertMail('drag'),
  });

  const cardDrag = useDragToTarget({
    enabled: step === 2 && !busy,
    targetRef: cardARef,
    onDrop: () => merge('drag'),
    // 놓은 자리에서 그대로 합쳐지며 사라지도록 (제자리로 튕겨 돌아가지 않게)
    keepOffsetOnDrop: true,
  });

  /* 서비스 화면에 넘길 상태 */
  const showA = step === 1 || step === 2;
  const showB = step === 2 && phase !== 'merging';
  const merging = phase === 'merging';
  const count = step === 3 ? 0 : merging ? 1 : (step >= 1 ? 1 : 0) + (step >= 2 ? 1 : 0);

  /*
   * 캐릭터 표정 (Figma '캐릭터 최종')
   *   메일을 입력창 위로 가져오거나 글이 입력창에 들어 있으면 입을 벌리고,
   *   그 외에는 '채워 주세요'가 비어 있으면 입이 없는 표정, 하나라도 있으면 먹는 표정입니다.
   */
  const catMood: CatMood = mailDrag.over || phase === 'feeding' ? 'openMouth' : count > 0 ? 'eating' : 'start';

  const list = (
    <AnimatePresence initial={false}>
      {showA && (
        <TaskCard
          key={`a-${state.round}`}
          ref={cardARef}
          task={merging ? mergedTask : taskFromMail}
          expanded={merging}
          receiving={cardDrag.over}
          dropHint={cardDrag.dragging}
          dropLabel={cardDrag.over ? '놓으면 하나로 합쳐져요' : cardDrag.dragging ? '여기에 놓으세요' : undefined}
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: -90, scale: 0.9, transition: { duration: 0.4 } }}
        />
      )}
      {showB && (
        <TaskCard
          key={`b-${state.round}`}
          task={taskFromChat}
          lifted={cardDrag.dragging}
          className={
            step === 2 && !busy && !touchOnly
              ? // 마우스: 잡을 수 있는 카드임을 링으로 알려 줍니다 (잡으면 멈춤)
                clsx(
                  'cursor-grab active:cursor-grabbing',
                  // 카드 그림자는 유지하고 분홍 링을 더해 3번 퍼뜨림 (서비스 화면 기준 크기)
                  !cardDrag.dragging &&
                    'animate-[nudgeCardRing_1.6s_ease-out_0.5s_3] motion-reduce:animate-none motion-reduce:shadow-[0_2px_12px_2px_rgba(42,42,42,0.1),0_0_0_4px_var(--color-accent-mark)]',
                )
              : undefined
          }
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          // 끄는 중이거나, 놓아서 합쳐지는 중일 때만 끈 위치를 씁니다.
          // (그 외에는 항상 제자리 — 이전 판에서 놓았던 위치가 '다시 해보기' 뒤에 남지 않도록)
          animate={{
            opacity: 1,
            scale: 1,
            x: cardDrag.dragging || merging ? cardDrag.offset.x : 0,
            y: cardDrag.dragging || merging ? cardDrag.offset.y : 0,
            rotate: cardDrag.dragging ? 1.2 : 0,
          }}
          transition={followPointer(cardDrag.dragging || merging)}
          exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
          {...cardDrag.bind}
        />
      )}
    </AnimatePresence>
  );

  const app = (
    <MoaNyangApp
      count={count}
      inputRef={inputRef}
      inputText={inputTextOf(state, { mail: mail.picked, chat: chat.text })}
      catMood={catMood}
      inputActive={mailDrag.over}
      inputHint={mailDrag.dragging}
      // 카톡 카드(할 일 없음)가 생기면 23일에 점선 칩으로, 합치면 완성된 일정으로 바뀝니다
      day23Event={step === 3 ? eventTitle : step === 2 ? taskFromChat.title : null}
      day23Kind={step === 3 ? 'todo' : 'noTask'}
      list={list}
    />
  );

  const mailDone = step >= 1 || (step === 0 && busy);
  const chatDone = step >= 2 || (step === 1 && busy);
  const chatActive = step === 1 && !busy;

  return (
    <div className="pb-12">
      <ol className="flex gap-2 max-md:gap-1.5" aria-label="체험 단계">
        {STEP_LABELS.map((label, i) => {
          const done = step > i || (step === 3 && i === 2);
          const current = !done && step === i;
          return (
            <li
              key={label}
              className={clsx(
                'flex min-w-0 flex-1 items-center gap-2.5 rounded-md bg-bg-surface text-[14px] font-bold max-md:flex-col max-md:items-start max-md:gap-1.5 max-md:text-[12.5px]',
                current
                  ? 'border-2 border-text-primary px-[13px] py-[11px] text-text-primary max-md:p-[9px]'
                  : 'border border-border-default px-3.5 py-3 max-md:p-2.5',
                !current && (done ? 'text-text-secondary' : 'text-text-tertiary'),
              )}
              aria-current={current ? 'step' : undefined}
            >
              <span
                className={clsx(
                  'inline-flex size-6 shrink-0 items-center justify-center rounded-[12px] text-[12px]',
                  current
                    ? 'bg-bg-inverse text-text-inverse'
                    : clsx('text-text-secondary', done ? 'bg-border-default' : 'bg-bg-chip'),
                )}
                aria-hidden="true"
              >
                {done ? '✓' : i + 1}
              </span>
              <span className="truncate max-md:whitespace-normal">
                {label}
                {done && <span className="sr-only"> (완료)</span>}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex min-h-[52px] items-center gap-3 rounded-md bg-bg-inverse px-4 py-3 max-md:flex-wrap">
        <span className="shrink-0 rounded-[6px] bg-bg-surface px-2 py-[3px] text-[11px] font-medium text-text-primary">
          {step === 3 ? '완료' : '다음'}
        </span>
        {/* 문구가 단계마다 길이가 달라도 막대 높이가 바뀌지 않도록 두 줄 높이를 잡아 두고, 한 줄일 때는 가운데 정렬 */}
        <p
          ref={statusRef}
          className="flex min-h-[3em] min-w-0 flex-1 items-center text-[15px] leading-[1.5] text-text-inverse focus:outline-none max-md:basis-[calc(100%-60px)] max-md:text-[14px]"
          role="status"
          tabIndex={-1}
        >
          {(touchOnly ? NEXT_TEXT_TOUCH : NEXT_TEXT)[step]}
        </p>
        <div className="flex shrink-0 gap-3 max-md:w-full max-md:*:flex-1">
          {step === 2 && (
            <Button
              variant="accent"
              // 터치 화면에서만 보이고, 마우스에서는 끌어서 합치도록 숨깁니다 (키보드로 Tab 이동하면 나타남)
              className={touchOnly ? (busy ? undefined : NUDGE) : KEYBOARD_ONLY}
              onClick={() => merge('button')}
              disabled={busy}
            >
              두 카드 합치기
            </Button>
          )}
          {/* 처음부터 자리를 잡아 두고 0단계에서는 숨깁니다 — 나타날 때 막대 높이가 바뀌지 않도록 */}
          <Button variant="light" className={step === 0 ? 'invisible' : undefined} onClick={reset}>
            다시 해보기
          </Button>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-6 max-xl:flex-col max-xl:items-stretch">
        <div className="flex flex-[0_0_371px] flex-col gap-3 max-xl:basis-auto">
          <div className="flex items-center justify-between text-[12px] text-text-tertiary">
            <p>
              <strong className="text-[15px] font-bold text-text-primary">받은 메시지</strong> <span>예시</span>
            </p>
            <span>{touchOnly ? '버튼으로 진행해요' : '메일은 끌어서, 카톡은 버튼으로'}</span>
          </div>

          <motion.article
            className={clsx(
              MESSAGE,
              mailDone ? 'border-border-default opacity-50' : MESSAGE_ACTIVE,
              step === 0 && !busy && 'cursor-grab',
              mailDrag.dragging && 'z-10 cursor-grabbing shadow-[0_16px_36px_rgba(0,0,0,0.18)]',
            )}
            animate={{ x: mailDrag.offset.x, y: mailDrag.offset.y }}
            // 입력창에 놓았으면 제자리로 날아가지 않고 바로 '넣었어요' 상태로 돌아옵니다
            transition={followPointer(mailDrag.dragging || mailDrag.dropped)}
            aria-label="메일 메시지"
            {...mailDrag.bind}
          >
            <div className={MESSAGE_META}>
              <span className={MESSAGE_SOURCE}>
                <img src={mailIcon} width={15} height={15} alt="" />
                <b className={MESSAGE_SOURCE_NAME}>메일</b>
                <span>{mail.sender}</span>
              </span>
              <span className={MESSAGE_TIME}>{mail.time}</span>
            </div>
            <p className="text-[14px] font-bold text-text-primary">{mail.subject}</p>
            <p className={MESSAGE_BODY}>{mail.lines.join(' ')}</p>
            <div className={MESSAGE_ACTION}>
              {mailDone ? (
                <Button disabled>넣었어요</Button>
              ) : touchOnly ? (
                // 터치 화면은 드래그가 없으므로 버튼으로 진행합니다
                <Button className={busy ? undefined : NUDGE} onClick={() => insertMail('button')} disabled={busy}>
                  메일 내용 넣기
                </Button>
              ) : (
                <>
                  {/* 마우스 사용자용 끌기 안내 (버튼 대신) */}
                  <span className="inline-flex min-h-11 items-center gap-1.5 text-[13px] font-medium text-accent-strong">
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                      <circle cx="5" cy="3" r="1.2" fill="currentColor" />
                      <circle cx="9" cy="3" r="1.2" fill="currentColor" />
                      <circle cx="5" cy="7" r="1.2" fill="currentColor" />
                      <circle cx="9" cy="7" r="1.2" fill="currentColor" />
                      <circle cx="5" cy="11" r="1.2" fill="currentColor" />
                      <circle cx="9" cy="11" r="1.2" fill="currentColor" />
                    </svg>
                    카드를 잡아서 오른쪽 입력창에 놓아 보세요
                  </span>
                  {/* 마우스에서는 숨기고, 키보드로 Tab 이동하면 나타나는 버튼 */}
                  <Button className={KEYBOARD_ONLY} onClick={() => insertMail('button')} disabled={busy}>
                    메일 내용 넣기
                  </Button>
                </>
              )}
            </div>
          </motion.article>

          <article
            className={clsx(
              MESSAGE,
              chatDone
                ? 'border-border-default opacity-50'
                : chatActive
                  ? MESSAGE_ACTIVE
                  : 'border-border-default opacity-[0.55]',
            )}
            aria-label="카톡 메시지"
          >
            <div className={MESSAGE_META}>
              <span className={MESSAGE_SOURCE}>
                <img src={chatIcon} width={15} height={15} alt="" />
                <b className={MESSAGE_SOURCE_NAME}>카톡</b>
                <span>{chat.sender}</span>
              </span>
              <span className={MESSAGE_TIME}>{chat.time}</span>
            </div>
            <p className={MESSAGE_BODY}>{chat.text}</p>
            <div className={MESSAGE_ACTION}>
              {chatDone ? (
                <Button disabled>넣었어요</Button>
              ) : (
                <>
                  <Button className={chatActive ? NUDGE : undefined} onClick={pasteChat} disabled={!chatActive}>
                    복사해서 붙여넣기
                  </Button>
                  {step === 0 && <span className="text-[12px] text-text-tertiary">메일을 먼저 넣어 보세요</span>}
                </>
              )}
            </div>
          </article>
        </div>

        {/* 세로로 쌓일 때 확대 보기가 실제 크기(1배)보다 커지지 않도록 */}
        <div className="min-w-0 flex-1 max-xl:w-full max-xl:max-w-[824px]">
          {narrow ? (
            <Scaled baseWidth={APP_WIDTH} baseHeight={APP_HEIGHT} crop={MOBILE_CROP} className={PREVIEW_FRAME}>
              {app}
            </Scaled>
          ) : (
            <Scaled
              baseWidth={APP_WIDTH}
              baseHeight={APP_HEIGHT}
              crop={DESKTOP_CROP}
              // 서비스 화면 일부를 잘라 보여주므로, 잘린 왼쪽 캘린더가 자연스럽게 사라지도록 흐리게 처리
              className={clsx(
                PREVIEW_FRAME,
                'border border-border-default bg-gray-g20 after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:z-1 after:w-[72px] after:bg-[linear-gradient(to_right,var(--color-gray-g20),transparent)]',
              )}
            >
              {app}
            </Scaled>
          )}
          {narrow && (
            <AnimatePresence>
              {step === 3 && (
                <motion.p
                  className="mt-3 rounded-md border border-border-default bg-bg-surface px-3.5 py-2.5 text-[14px] text-text-body"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  캘린더 <b>10월 23일(금)</b>에 ‘{eventTitle}’이 올라갔어요
                </motion.p>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
