import { ButtonLink } from '../components/Button';
import { Logo } from '../components/Logo';

const link = 'text-[15px] text-text-secondary no-underline hover:text-text-primary max-md:hidden';

export function Nav() {
  return (
    <header className="sticky top-0 z-20 bg-[color-mix(in_srgb,var(--color-bg-page)_88%,transparent)] [backdrop-filter:saturate(1.4)_blur(10px)] [-webkit-backdrop-filter:saturate(1.4)_blur(10px)]">
      <nav className="container flex h-[76px] items-center justify-between max-md:h-16" aria-label="주요 메뉴">
        <a className="rounded-[6px] text-inherit no-underline" href="#top" aria-label="모아냥 처음으로">
          <Logo />
        </a>
        <div className="flex items-center gap-7">
          <a className={link} href="#how">
            이렇게 정리돼요
          </a>
          <a className={link} href="#try">
            직접 정리해 보기
          </a>
          <a className={link} href="#download">
            다운로드
          </a>
          <ButtonLink href="#notify" size="sm">
            출시 알림 받기
          </ButtonLink>
        </div>
      </nav>
    </header>
  );
}
