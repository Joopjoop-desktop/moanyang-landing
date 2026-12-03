import clsx from 'clsx';
import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';

type Variant = 'primary' | 'ghost' | 'light' | 'accent' | 'disabled';
type Size = 'sm' | 'md';

type Common = { variant?: Variant; size?: Size; block?: boolean };

const base =
  'inline-flex shrink-0 items-center justify-center border leading-[normal] font-bold whitespace-nowrap no-underline transition-[background-color,border-color,transform] duration-150 ease-[ease] active:not-disabled:[transform:scale(0.98)] motion-reduce:transition-none';

const sizes: Record<Size, string> = {
  // Figma Button / SM: 높이 44, 좌우 16, 14px Bold, 모서리 9
  sm: 'h-11 rounded-sm px-4 text-[14px]',
  // Figma Button / MD: 높이 48, 좌우 22, 16px Bold, 모서리 10
  md: 'h-12 rounded-md px-[22px] text-[16px]',
};

const variants: Record<Variant, string> = {
  primary: 'border-bg-inverse bg-bg-inverse text-text-inverse hover:bg-gray-g100',
  ghost: 'border-border-strong bg-transparent text-text-primary hover:bg-bg-surface',
  light: 'border-bg-surface bg-bg-surface text-text-primary hover:bg-gray-g30',
  accent:
    'border-accent-default bg-accent-default text-text-primary hover:bg-[color-mix(in_srgb,var(--color-accent-default)_85%,var(--color-accent-strong))]',
  disabled: 'cursor-not-allowed border-bg-disabled bg-bg-disabled text-text-tertiary',
};

function cx(variant: Variant, size: Size, block?: boolean, extra?: string) {
  return clsx(base, variants[variant], sizes[size], block && 'w-full', extra);
}

export function Button({
  variant = 'primary',
  size = 'sm',
  block,
  className,
  type = 'button',
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cx(rest.disabled ? 'disabled' : variant, size, block, className)} {...rest} />;
}

export function ButtonLink({
  variant = 'primary',
  size = 'sm',
  block,
  className,
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={cx(variant, size, block, className)} {...rest} />;
}
