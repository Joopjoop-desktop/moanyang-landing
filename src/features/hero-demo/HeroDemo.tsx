import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Scaled } from '../../components/Scaled';
import { MoaNyangApp, APP_HEIGHT, APP_WIDTH } from '../../components/app/MoaNyangApp';
import { TaskCard } from '../../components/app/TaskCard';
import { chat, eventTitle, mail, mergedTask, taskFromChat, taskFromMail } from '../../data/demo';
import { useHeroClock } from './useHeroClock';
import { useMedia } from '../../lib/useMedia';
import {
  APP_ON_STAGE,
  CHAPTER_COUNT,
  SCENES,
  STAGE,
  cameraAt,
  chapterProgressAt,
  frameAt,
  type HeroFrame,
  type Measures,
  type Scene,
} from './timeline';
import windowDotsMail from '../../assets/figma/window-dots-mail.svg';
import windowDotsKakao from '../../assets/figma/window-dots-kakao.svg';
import mailIcon from '../../assets/figma/icon-mail.svg';
import avatar from '../../assets/figma/avatar.svg';
import cursorImg from '../../assets/figma/cursor.svg';
import clsx from 'clsx';

/** 메일·카톡 창 공통 (무대 내부 좌표는 Figma 'Hero Demo' 1136 × 607.6 그대로) */
const WINDOW =
  'absolute left-[15.85px] h-[217.95px] w-[369.86px] overflow-hidden rounded-[9.25px] shadow-[0_10.57px_23.78px_rgba(0,0,0,0.14)]';
const WINDOW_BAR = 'flex h-[33.02px] items-center gap-[7.93px] px-[11.89px] text-[10.57px] leading-[normal]';
/** 메일 본문에서 끌어서 고른 영역 */
const SELECTION = 'absolute left-[-1.98px] h-[19.81px] rounded-[2.64px] bg-demo-selection';
const MENU_ITEM = 'rounded-[3.96px] px-[9.25px] py-[5.28px]';
/** 단계 막대 (보이는 막대는 4px, 손가락용 누르는 영역은 dot 버튼이 넓게 잡습니다) */
const BAR = 'absolute inset-x-[3px] top-2.5 h-[3.96px] rounded-[2px] max-sm:top-[18px]';

/** 커서 그림에서 화살표 끝이 있는 위치 */
const CURSOR_TIP = { x: 4.68, y: 2.81 };

function MailWindow({
  selection,
  lineRefs,
  lineWidths,
}: {
  selection: [number, number];
  lineRefs: [React.RefObject<HTMLSpanElement | null>, React.RefObject<HTMLSpanElement | null>];
  lineWidths: Measures;
}) {
  return (
    <div className={clsx(WINDOW, 'top-[72.65px] border-[0.66px] border-border-default bg-gray-g00')}>
      <div className={clsx(WINDOW_BAR, 'bg-demo-mail-titlebar text-text-secondary')}>
        <img src={windowDotsMail} width={34.34} height={7.93} alt="" />
        <img src={mailIcon} width={11.89} height={11.89} alt="" />
        <span>받은편지함</span>
      </div>
      <div className="flex flex-col gap-[6.6px] px-[17.17px] pt-[14.53px]">
        <div className="flex h-[15px] items-center justify-between text-[10.57px] text-text-body">
          <span>{mail.sender}</span>
          <span className="text-[9.25px] text-text-tertiary">{mail.time}</span>
        </div>
        <p className="h-5 text-[13.87px] leading-5 font-bold text-text-primary">{mail.subject}</p>
        <div className="relative h-[71.33px]">
          <span className={SELECTION} style={{ top: 1.32, width: selection[0] * (lineWidths.line1 + 4) }} />
          <span className={SELECTION} style={{ top: 1.32 + 23.78, width: selection[1] * (lineWidths.line2 + 4) }} />
          {mail.lines.map((line, i) => (
            <span
              key={line}
              ref={i < 2 ? lineRefs[i] : undefined}
              className="absolute left-0 text-[12.55px] leading-[22.46px] whitespace-nowrap text-text-body"
              style={{ top: i * 23.78 }}
            >
              {line}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function KakaoWindow({ progress, bubbleActive }: { progress: number; bubbleActive: boolean }) {
  return (
    <div
      className={clsx(WINDOW, 'top-[336.84px] bg-demo-kakao-bg')}
      style={{
        opacity: progress,
        transform: `translateY(${(1 - progress) * 18}px)`,
        visibility: progress === 0 ? 'hidden' : 'visible',
      }}
    >
      <div className={clsx(WINDOW_BAR, 'bg-demo-kakao-titlebar text-text-body')}>
        <img src={windowDotsKakao} width={34.34} height={7.93} alt="" />
        <span>{chat.sender}</span>
        <span className="text-[8.59px] text-text-secondary">카카오톡</span>
      </div>
      <div className="flex items-start gap-[7.93px] px-[14.53px] pt-[15.85px]">
        <img src={avatar} width={30.38} height={30.38} alt="" />
        <div className="flex flex-col gap-[3.96px]">
          <span className="text-[9.91px] leading-[normal] text-text-body">{chat.sender}</span>
          <div className="flex items-end gap-[5.28px]">
            <p
              className={clsx(
                'w-[239.09px] rounded-[2.64px_10.57px_10.57px_10.57px] bg-gray-g00 px-[10.57px] py-[7.93px] text-[11.89px] leading-[17.83px] text-text-primary outline-[1.32px] transition-[outline-color] duration-150 ease-[ease] outline-solid motion-reduce:transition-none',
                bubbleActive ? 'outline-main-blue' : 'outline-transparent',
              )}
            >
              {chat.text}
            </p>
            <span className="text-[8.59px] whitespace-nowrap text-text-secondary">{chat.clock}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 자막 중 em 부분에 형광펜을 칠합니다 */
function CaptionText({ scene }: { scene: Scene }) {
  const i = scene.caption.indexOf(scene.em);
  if (i < 0) return <>{scene.caption}</>;
  return (
    <>
      {scene.caption.slice(0, i)}
      {/* 히어로 제목과 같은 형광펜 띠 */}
      <strong className="bg-[linear-gradient(transparent_50%,var(--color-accent-mark)_50%,var(--color-accent-mark)_95%,transparent_95%)] box-decoration-clone font-bold">
        {scene.em}
      </strong>
      {scene.caption.slice(i + scene.em.length)}
    </>
  );
}

function ContextMenu({ state }: { state: HeroFrame['menu'] }) {
  if (state === 'hidden') return null;
  return (
    <div className="absolute top-[435.25px] left-[197.48px] flex w-[99.07px] animate-[pop_0.14s_var(--ease-out)] flex-col rounded-[6.6px] border-[0.66px] border-border-default bg-gray-g00 p-[3.96px] text-[11.23px] shadow-[0_6.6px_15.85px_rgba(0,0,0,0.16)] motion-reduce:animate-none">
      <span className={clsx(MENU_ITEM, state === 'hover' ? 'bg-demo-menu-active text-main-blue' : 'text-text-body')}>
        복사
      </span>
      <span className={clsx(MENU_ITEM, 'text-text-body')}>답장</span>
      <span className={clsx(MENU_ITEM, 'text-text-body')}>전달</span>
    </div>
  );
}

export function HeroDemo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const [measures, setMeasures] = useState<Measures>({ line1: 214, line2: 190 });
  const clock = useHeroClock(rootRef);
  // 좁은 화면에서는 무대 전체 대신 지금 동작이 일어나는 곳을 확대해서 따라갑니다
  const compact = useMedia('(max-width: 640px)');

  // 폰트가 로드된 뒤 메일 문장 너비를 재서 선택 영역이 글자 끝에 맞도록 합니다
  useLayoutEffect(() => {
    const measure = () => {
      const l1 = line1Ref.current?.offsetWidth;
      const l2 = line2Ref.current?.offsetWidth;
      if (l1 && l2) setMeasures({ line1: l1, line2: l2 });
    };
    measure();
    document.fonts?.ready.then(measure);
  }, []);

  const f = useMemo(() => frameAt(clock.t, measures), [clock.t, measures]);
  const scene = SCENES[f.scene];
  const cam = compact ? cameraAt(clock.t) : null;

  // popLayout은 축소된 화면 안에서 위치 계산이 어긋나 튕기므로 쓰지 않습니다
  const list = (
    <AnimatePresence initial={false}>
      {(f.cardA === 'shown' || f.cardA === 'merged') && (
        <TaskCard
          key="a"
          task={f.cardA === 'merged' ? mergedTask : taskFromMail}
          expanded={f.cardA === 'merged'}
          receiving={f.cardAReceiving}
          filledCount={f.filled}
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: -80, scale: 0.9, transition: { duration: 0.45 } }}
        />
      )}
      {f.cardB === 'shown' && (
        <TaskCard
          key="b"
          task={taskFromChat}
          lifted={f.cardBLifted}
          style={{ x: f.cardBOffset.x, y: f.cardBOffset.y, rotate: f.cardBLifted ? 1.2 : 0 }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
        />
      )}
    </AnimatePresence>
  );

  return (
    <div
      ref={rootRef}
      className="overflow-hidden rounded-[16px] border border-border-default bg-bg-surface max-sm:rounded-[12px]"
    >
      {/* 화면 낭독기에는 단계 설명 목록을 대신 읽어 줍니다 */}
      <div className="sr-only">
        <p>모아냥 사용 흐름을 보여주는 자동 재생 데모입니다.</p>
        <ol>
          {SCENES.map((s) => (
            <li key={s.start}>{s.caption}</li>
          ))}
        </ol>
      </div>

      <Scaled
        baseWidth={STAGE.w}
        baseHeight={STAGE.h}
        crop={cam ? { x: cam.x, y: cam.y, w: cam.w, h: cam.w } : undefined}
        className="bg-demo-stage-bg"
      >
        <div
          className="pointer-events-none relative h-[607.63px] w-[1136px] overflow-hidden bg-demo-stage-bg text-text-body select-none"
          aria-hidden="true"
        >
          <div className="absolute" style={{ left: APP_ON_STAGE.x, top: APP_ON_STAGE.y }}>
            <Scaled
              baseWidth={APP_WIDTH}
              baseHeight={APP_HEIGHT}
              scale={APP_ON_STAGE.scale}
              style={{ overflow: 'visible' }}
            >
              <MoaNyangApp
                count={f.count}
                inputText={f.inputText}
                catMood={f.catMood}
                feedPressed={f.feedPressed}
                inputActive={f.inputActive}
                day23Event={f.day23 ? eventTitle : null}
                list={list}
              />
            </Scaled>
          </div>

          <MailWindow selection={f.selection} lineRefs={[line1Ref, line2Ref]} lineWidths={measures} />
          <KakaoWindow progress={f.kakao} bubbleActive={f.bubbleActive} />
          <ContextMenu state={f.menu} />

          {f.pasteHint && (
            <div className="absolute top-[71.33px] left-[857.28px] flex animate-[pop_0.18s_var(--ease-out)] items-center gap-[6.6px] rounded-[6.6px] bg-main-black px-[9.25px] py-[6.6px] text-[9.91px] whitespace-nowrap text-gray-g00 motion-reduce:animate-none">
              <span className="text-[9.25px] font-medium text-demo-key-text">Ctrl + V</span>
              <span>붙여넣기</span>
            </div>
          )}

          {f.ghost && (
            <div
              className="absolute w-[216.64px] origin-top-left rounded-[6.6px] border-[1.32px] border-main-blue bg-gray-g00 px-[9.25px] py-[7.93px] text-[10.57px] leading-[15.85px] text-text-body shadow-[0_9.25px_19.81px_rgba(0,0,0,0.22)]"
              style={{
                left: f.ghost.x,
                top: f.ghost.y,
                opacity: f.ghost.opacity,
                transform: `scale(${f.ghost.scale})`,
              }}
            >
              {mail.picked}
            </div>
          )}

          <img
            className="absolute z-5 origin-[4.68px_2.81px] transition-transform duration-[80ms] ease-[ease] motion-reduce:transition-none"
            src={cursorImg}
            width={22.46}
            height={22.46}
            alt=""
            style={{
              left: f.cursor.x - CURSOR_TIP.x,
              top: f.cursor.y - CURSOR_TIP.y,
              transform: f.cursor.pressed ? 'scale(0.88)' : undefined,
            }}
          />

          <div className="pointer-events-none absolute inset-0 z-6 bg-demo-stage-bg" style={{ opacity: f.veil }} />
        </div>
      </Scaled>

      <div className="flex min-h-[52px] items-center gap-[13px] border-t border-border-default bg-bg-surface py-2.5 pr-3.5 pl-[21px] max-sm:flex-wrap max-sm:gap-x-2.5 max-sm:gap-y-1.5 max-sm:pr-2.5 max-sm:pl-3.5">
        <span className="shrink-0 text-[11.2px] font-medium text-demo-caption-index tabular-nums">
          {scene.chapter + 1} / {CHAPTER_COUNT}
        </span>
        {/* 바뀔 때 이전 자막은 위로, 새 자막은 아래에서 올라옵니다 (같은 칸에 겹쳐서 높이가 흔들리지 않게) */}
        {/* 모바일: 자막이 한 줄·두 줄을 오가도 아래 내용이 흔들리지 않게 두 줄 높이를 확보합니다 */}
        <div
          className="grid min-w-0 flex-1 max-sm:order-3 max-sm:min-h-[calc(17px*1.45*2+4px)] max-sm:basis-full max-sm:pb-1"
          aria-hidden="true"
        >
          <AnimatePresence initial={false}>
            <motion.p
              key={f.scene}
              // 두 줄이 될 때 마지막 줄에 한 단어만 남지 않도록 줄 길이를 고르게 나눕니다
              className="text-[16px] leading-[1.45] font-semibold tracking-[-0.2px] text-balance text-text-primary [grid-area:1/1] max-sm:text-[17px]"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <CaptionText scene={scene} />
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="flex shrink-0 items-center gap-2.5 max-sm:ml-auto">
          <div className="flex items-center gap-0.5" role="group" aria-label="데모 단계 이동">
            {Array.from({ length: CHAPTER_COUNT }, (_, c) => (
              <button
                key={c}
                type="button"
                // 보이는 막대는 4px이지만 누르는 영역은 24px(모바일 40px) 높이로 넉넉하게 둡니다
                className={clsx(
                  'group relative h-6 border-0 bg-transparent p-0 max-sm:h-10',
                  c === f.chapter ? 'w-[32.4px]' : 'w-[24.5px]',
                )}
                aria-label={`${c + 1}단계 보기`}
                aria-current={c === f.chapter ? 'step' : undefined}
                onClick={() => clock.goToChapter(c)}
              >
                {/* 지금 단계는 다음 단계까지 남은 시간만큼 차오릅니다 */}
                {/* 회색 막대 (지금 단계는 조금 더 진하게) */}
                <span
                  className={clsx(
                    BAR,
                    'transition-[background-color] duration-200 ease-[ease] group-hover:bg-gray-g50 motion-reduce:transition-none',
                    c === f.chapter ? 'bg-gray-g50' : 'bg-border-default',
                  )}
                />
                {c === f.chapter && (
                  <span
                    className={clsx(BAR, 'origin-left bg-main-black')}
                    style={{ transform: `scaleX(${chapterProgressAt(clock.t)})` }}
                  />
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="inline-flex size-8 items-center justify-center rounded-full border border-border-default bg-bg-surface p-0 text-text-primary hover:bg-gray-g20 max-sm:size-10"
            onClick={clock.userPaused ? clock.play : clock.pause}
            aria-label={clock.userPaused ? '데모 재생' : '데모 일시정지'}
          >
            {clock.userPaused ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path
                  d="M3.5 2.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L4.4 1.7a.6.6 0 0 0-.9.5Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <rect x="3" y="2" width="2.8" height="10" rx="0.8" fill="currentColor" />
                <rect x="8.2" y="2" width="2.8" height="10" rx="0.8" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
