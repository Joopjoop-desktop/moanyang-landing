import { ButtonLink } from '../components/Button';
import { HeroDemo } from '../features/hero-demo/HeroDemo';
import infoIcon from '../assets/figma/icon-info.svg';

export function Hero() {
  return (
    <section className="pt-[72px] max-sm:pt-10" aria-labelledby="hero-title">
      <div className="container">
        <div className="flex items-end justify-between gap-12 pb-14 max-sm:pb-9 max-xl:flex-col max-xl:items-start max-xl:gap-7">
          <div className="flex flex-[0_1_635px] flex-col gap-5 max-xl:max-w-[635px] max-xl:basis-auto">
            <p className="text-[13px] font-medium text-text-secondary">
              Windows&nbsp;·&nbsp;macOS 데스크톱 앱 — 현재 개발 중
            </p>
            <h1
              id="hero-title"
              className="text-[68px] leading-[1.12] font-bold tracking-[-0.035em] text-text-primary max-sm:text-[clamp(36px,10.5vw,48px)]"
            >
              메일로 온 업무,
              <br />
              카톡으로 온 마감.
              <br />
              {/* Figma 'Mark': 줄 높이 76 중 47~70 구간에 accent/mark 띠 */}
              <span className="bg-[linear-gradient(transparent_61.8%,var(--color-accent-mark)_61.8%,var(--color-accent-mark)_92.1%,transparent_92.1%)] box-decoration-clone">
                합치면 하나의 일정.
              </span>
            </h1>
          </div>
          <div className="flex flex-[0_1_453px] flex-col items-start max-xl:max-w-[635px] max-xl:basis-auto">
            <p className="text-[18px] leading-[1.7] text-text-secondary max-sm:text-[16px]">
              필요한 메시지만 골라 모아냥에 넣으세요.
              <br />
              할&nbsp;일은&nbsp;카드로 정리되고, 나중에 온 일정은 기존&nbsp;카드에 합쳐 캘린더에 올라갑니다.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {/* 모바일에서는 체험 섹션이 숨겨지므로 그리로 가는 버튼도 숨깁니다 */}
              <ButtonLink href="#try" size="md" className="max-md:hidden">
                직접 정리해 보기
              </ButtonLink>
              <ButtonLink href="#download" size="md" variant="ghost">
                앱 다운로드
              </ButtonLink>
            </div>
            <p className="mt-[18px] flex items-center gap-2 text-[14px] text-text-secondary max-sm:items-start max-sm:text-[13px]">
              <img className="shrink-0 max-sm:mt-px" src={infoIcon} width={16} height={16} alt="" />
              메일&#x2060;·&#x2060;메신저를 자동으로 읽지 않아요. 직접&nbsp;고른&nbsp;내용만&nbsp;정리합니다.
            </p>
          </div>
        </div>
        <HeroDemo />
      </div>
    </section>
  );
}
