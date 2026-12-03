import { SectionHead } from '../components/SectionHead';
import { TryPanel } from '../features/try-panel/TryPanel';
import infoIcon from '../assets/figma/icon-info-sm.svg';

export function TrySection() {
  return (
    // 모바일에서는 체험 섹션을 보여주지 않습니다
    <section id="try" className="pt-[120px] pb-10 max-sm:pt-20 max-md:hidden" aria-labelledby="try-title">
      <div className="container">
        <SectionHead
          id="try-title"
          eyebrow="직접 정리해 보기"
          title={
            <>
              메일 하나, 카톡 하나.
              <br />세 번 누르면 일정이 됩니다.
            </>
          }
          aside={
            <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-default bg-bg-surface px-3 py-1.5 text-[12.5px] text-text-secondary">
              <img src={infoIcon} width={14} height={14} alt="" />
              예시 데이터로 동작하는 데모입니다
            </p>
          }
        />
        <TryPanel />
      </div>
    </section>
  );
}
