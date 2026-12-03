import type { ReactNode } from 'react';

type Props = { id: string; eyebrow: string; title: ReactNode; aside?: ReactNode };

export function SectionHead({ id, eyebrow, title, aside }: Props) {
  return (
    <div className="flex items-end justify-between gap-4 pb-8 max-md:flex-col max-md:items-start">
      <div className="flex flex-col gap-3.5">
        <p className="text-[13px] font-medium text-text-secondary">{eyebrow}</p>
        <h2
          id={id}
          className="text-[44px] leading-[1.2] font-bold tracking-[-0.03em] text-text-primary max-md:text-[clamp(28px,8vw,36px)]"
        >
          {title}
        </h2>
      </div>
      {aside}
    </div>
  );
}
