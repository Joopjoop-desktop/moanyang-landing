import { useId, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '../components/Button';
import { trackNotifySubmit } from '../lib/analytics';
import { joinWaitlist, type Os } from '../lib/waitlist';
import clsx from 'clsx';
import badgeDot from '../assets/figma/badge-dot.svg';

const OS_OPTIONS: { value: Os; label: string }[] = [
  { value: 'windows', label: 'Windows' },
  { value: 'macos', label: 'macOS' },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * 개인정보 수집·이용 동의 안내 (개인정보 보호법 제15조 제2항의 고지 4항목).
 * 문구는 초안입니다 — 개인정보보호위원회 '개인정보 처리 동의 안내서' 기준으로 최종 확인이 필요합니다.
 * 내용을 바꾸면 PRIVACY_VERSION도 함께 올려서, 누가 어떤 안내에 동의했는지 구분되게 합니다.
 */
export const PRIVACY_VERSION = '2026-10-22';

const PRIVACY_NOTICE: { label: string; value: string }[] = [
  { label: '수집 항목', value: '이메일, 사용하는 OS, 출시 전 테스트 참여 의향' },
  { label: '수집 목적', value: '출시 알림 및 출시 전 테스트 안내 메일 발송' },
  { label: '보유·이용 기간', value: '출시 알림 발송 후 지체 없이 파기 (동의를 철회하면 즉시 파기)' },
  {
    label: '동의 거부 권리',
    value: '동의를 거부할 수 있으며, 거부하면 출시 알림을 받을 수 없습니다.',
  },
];

const error = 'text-[13px] text-accent-strong';
const label = 'p-0 text-[14px] font-bold text-text-primary';
const optional = 'text-[13px] text-text-tertiary';
const fieldset = 'm-0 flex min-w-0 flex-col gap-2 border-0 p-0';
const check = 'relative flex cursor-pointer items-center gap-2.5 text-[14px] leading-[1.5] text-text-primary';
/** 진짜 체크박스는 투명하게 겹쳐 두고, 바로 뒤의 checkBox가 모양을 그립니다 (peer) */
const checkInput = 'peer absolute m-0 size-5 opacity-0';
const checkBox =
  'size-5 shrink-0 rounded-[4px] border-[1.5px] border-border-strong bg-bg-surface bg-[length:12px] bg-center bg-no-repeat transition-[background-color,border-color] duration-150 ease-[ease] peer-checked:border-bg-inverse peer-checked:bg-bg-inverse peer-checked:bg-check-mark peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-main-blue motion-reduce:transition-none';
const panelPad = 'flex flex-col p-7 max-sm:p-5';

type Errors = { email?: string; os?: string; privacy?: string };

function validate(email: string, os: Os[], privacy: boolean): Errors {
  const errors: Errors = {};
  if (!email.trim()) errors.email = '이메일을 입력해 주세요.';
  else if (!EMAIL_RE.test(email.trim())) errors.email = '이메일 형식을 확인해 주세요.';
  if (os.length === 0) errors.os = '사용하는 OS를 하나 이상 골라 주세요.';
  if (!privacy) errors.privacy = '출시 알림을 받으려면 개인정보 수집·이용에 동의해 주세요.';
  return errors;
}

/** 'Windows', 'macOS', 'Windows · macOS' */
function osLabel(os: Os[]) {
  return OS_OPTIONS.filter((o) => os.includes(o.value))
    .map((o) => o.label)
    .join(' · ');
}

export function Notify() {
  const uid = useId();
  const [email, setEmail] = useState('');
  const [os, setOs] = useState<Os[]>([]);
  const [beta, setBeta] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  /** 저장 자체가 실패했을 때 (네트워크 등) 폼 아래에 보여줄 안내 */
  const [formError, setFormError] = useState<string | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const focusOnMount = useRef(false);

  const ids = {
    email: `${uid}-email`,
    emailErr: `${uid}-email-err`,
    os: `${uid}-os`,
    osErr: `${uid}-os-err`,
    beta: `${uid}-beta`,
    privacy: `${uid}-privacy`,
    privacyErr: `${uid}-privacy-err`,
    notice: `${uid}-notice`,
  };

  function toggleOs(value: Os) {
    setOs((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
    if (errors.os) setErrors((p) => ({ ...p, os: undefined }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    const next = validate(email, os, privacy);
    setErrors(next);
    if (next.email) {
      emailRef.current?.focus();
      return;
    }
    if (next.os) {
      document.getElementById(`${ids.os}-${OS_OPTIONS[0].value}`)?.focus();
      return;
    }
    if (next.privacy) {
      document.getElementById(ids.privacy)?.focus();
      return;
    }

    setSubmitting(true);
    const result = await joinWaitlist({ email, os, betaOptIn: beta, privacyVersion: PRIVACY_VERSION });
    setSubmitting(false);

    if (result === 'duplicate') {
      setErrors({ email: '이미 신청하셨어요.' });
      emailRef.current?.focus();
      return;
    }
    if (result === 'error') {
      setFormError('신청을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.');
      return;
    }

    focusOnMount.current = true;
    setSubmitted(true);
    trackNotifySubmit({ os, betaOptIn: beta });
  }

  function reset() {
    focusOnMount.current = true;
    setSubmitted(false);
    setEmail('');
    setOs([]);
    setBeta(false);
    setPrivacy(false);
    setNoticeOpen(false);
    setErrors({});
    setFormError(null);
  }

  // 완료 화면 ↔ 폼이 바뀐 뒤 새로 나타난 쪽으로 포커스를 옮깁니다 (전환 애니메이션 뒤에 마운트되므로 ref 콜백에서 처리)
  const focusWhenMounted = (el: HTMLElement | null) => {
    if (el && focusOnMount.current) {
      focusOnMount.current = false;
      el.focus({ preventScroll: true });
    }
  };

  return (
    <section id="notify" className="pt-[120px] pb-10 max-sm:pt-20" aria-labelledby="notify-title">
      <div className="container">
        <div className="flex items-start gap-12 rounded-xl bg-bg-inverse p-14 max-sm:rounded-[16px] max-sm:px-5 max-sm:pt-8 max-sm:pb-5 max-xl:flex-col max-xl:gap-8">
          <div className="flex flex-[0_0_407px] flex-col items-start max-xl:max-w-[560px] max-xl:basis-auto">
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-default px-[11px] py-1 text-[12px] font-medium text-text-primary">
              <img src={badgeDot} width={8} height={8} alt="" />
              현재 개발 중
            </p>
            <h2
              id="notify-title"
              className="mt-[22px] text-[44px] leading-[1.2] font-bold tracking-[-0.03em] text-text-inverse max-sm:text-[32px]"
            >
              출시되면
              <br />
              가장 먼저 알려드릴게요.
            </h2>
            <p className="mt-[18px] text-[16px] leading-[1.7] text-border-strong">
              모아냥은 아직 출시 전인 Windows&nbsp;·&nbsp;macOS 데스크톱 앱입니다. 이 신청은 출시 알림을 받기&nbsp;위한
              것이며, 지금 앱을 내려받거나 결제하는 절차가 아닙니다.
            </p>
          </div>

          <div className="min-w-0 flex-1 rounded-lg bg-bg-surface max-xl:w-full">
            <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <motion.div
                  key="done"
                  ref={focusWhenMounted}
                  tabIndex={-1}
                  className={clsx(panelPad, 'min-h-[365px] items-start justify-center gap-3.5 focus:outline-none')}
                  role="status"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <span
                    className="inline-flex size-10 items-center justify-center rounded-full bg-accent-mark font-bold text-accent-strong"
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                  <p className="text-[22px] font-bold tracking-[-0.02em]">출시 알림 신청이 완료됐어요</p>
                  <p className="text-[15px] leading-[1.7] text-text-secondary">
                    <strong className="break-all text-text-primary">{email.trim()}</strong>
                    <br />
                    {osLabel(os)} 버전이 준비되면 알려드릴게요.
                    {beta && ' 출시 전 테스트 소식도 함께 보내드릴게요.'}
                    <br />
                    신청 확인 메일은 곧 보내드릴게요.
                  </p>
                  <Button variant="ghost" onClick={reset}>
                    다시 작성하기
                  </Button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  className={clsx(panelPad, 'gap-5')}
                  onSubmit={onSubmit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className={fieldset}>
                    <label className={label} htmlFor={ids.email}>
                      이메일
                    </label>
                    <input
                      ref={(el) => {
                        emailRef.current = el;
                        focusWhenMounted(el);
                      }}
                      id={ids.email}
                      className={clsx(
                        'h-12 w-full rounded-md border bg-bg-surface px-3.5 text-[16px] text-text-primary placeholder:text-text-faint focus-visible:border-transparent focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-text-primary',
                        errors.email ? 'border-accent-strong' : 'border-border-strong',
                      )}
                      type="email"
                      name="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? ids.emailErr : undefined}
                      required
                    />
                    {errors.email && (
                      <p id={ids.emailErr} className={error}>
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <fieldset className={fieldset} aria-describedby={errors.os ? ids.osErr : undefined}>
                    <legend className={label}>
                      사용하는 OS <span className={optional}>(여러 개 선택 가능)</span>
                    </legend>
                    <div className="flex gap-2">
                      {OS_OPTIONS.map((o) => {
                        const on = os.includes(o.value);
                        return (
                          <label
                            key={o.value}
                            className={clsx(
                              'flex h-12 flex-1 cursor-pointer items-center justify-center rounded-md border text-[15px] font-bold transition-[background-color,border-color,color] duration-150 ease-[ease] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-main-blue motion-reduce:transition-none',
                              on
                                ? 'border-bg-inverse bg-bg-inverse text-text-inverse'
                                : 'border-border-strong bg-bg-surface text-text-body hover:bg-gray-g20',
                            )}
                          >
                            <input
                              id={`${ids.os}-${o.value}`}
                              className="visually-hidden"
                              type="checkbox"
                              name="os"
                              value={o.value}
                              checked={on}
                              onChange={() => toggleOs(o.value)}
                            />
                            {o.label}
                          </label>
                        );
                      })}
                    </div>
                    {errors.os && (
                      <p id={ids.osErr} className={error}>
                        {errors.os}
                      </p>
                    )}
                  </fieldset>

                  <label className={check} htmlFor={ids.beta}>
                    <input
                      id={ids.beta}
                      className={checkInput}
                      type="checkbox"
                      checked={beta}
                      onChange={(e) => setBeta(e.target.checked)}
                    />
                    <span className={checkBox} aria-hidden="true" />
                    <span>
                      출시 전 테스트에 참여할 의향이 있어요&nbsp;<span className={optional}>(선택)</span>
                    </span>
                  </label>

                  {/* 개인정보 수집·이용 동의 (필수) */}
                  <div className="flex flex-col gap-2.5 border-t border-border-default pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <label className={check} htmlFor={ids.privacy}>
                        <input
                          id={ids.privacy}
                          className={checkInput}
                          type="checkbox"
                          checked={privacy}
                          onChange={(e) => {
                            setPrivacy(e.target.checked);
                            if (errors.privacy) setErrors((p) => ({ ...p, privacy: undefined }));
                          }}
                          aria-invalid={!!errors.privacy}
                          aria-describedby={errors.privacy ? ids.privacyErr : undefined}
                          required
                        />
                        <span className={checkBox} aria-hidden="true" />
                        <span>
                          <span className="font-bold text-accent-strong">[필수]</span> 개인정보
                          수집&#x2060;·&#x2060;이용에 동의해요
                        </span>
                      </label>
                      <button
                        type="button"
                        className="shrink-0 border-0 bg-transparent px-0.5 py-1 text-[13px] text-text-secondary underline underline-offset-[3px] hover:text-text-primary"
                        aria-expanded={noticeOpen}
                        aria-controls={ids.notice}
                        onClick={() => setNoticeOpen((v) => !v)}
                      >
                        {noticeOpen ? '접기' : '보기'}
                      </button>
                    </div>
                    {noticeOpen && (
                      <dl
                        id={ids.notice}
                        className="m-0 flex flex-col gap-2 rounded-md bg-bg-page px-4 py-3.5 text-[13px] leading-[1.6]"
                      >
                        {PRIVACY_NOTICE.map((n) => (
                          <div
                            key={n.label}
                            className="grid grid-cols-[92px_1fr] gap-2 max-sm:grid-cols-1 max-sm:gap-0.5"
                          >
                            <dt className="font-bold text-text-primary">{n.label}</dt>
                            <dd className="m-0 text-text-body">{n.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {errors.privacy && (
                      <p id={ids.privacyErr} className={error}>
                        {errors.privacy}
                      </p>
                    )}
                  </div>

                  <Button type="submit" size="md" block disabled={submitting} aria-busy={submitting}>
                    {submitting ? '신청하는 중…' : '출시 알림 신청하기'}
                  </Button>
                  {formError && (
                    <p className={error} role="alert">
                      {formError}
                    </p>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
