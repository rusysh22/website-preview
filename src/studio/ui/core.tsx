import type { ComponentProps, ReactNode } from 'react'
import { CircleCheck, Info, LoaderCircle, TriangleAlert } from 'lucide-react'
import clsx, { type ClassValue } from 'clsx'
import type { Tone } from '@/lib/l10n'

export const cx = (...values: ClassValue[]) => clsx(values)

/** Semantic tone → class sets. The only place tones become colours. */
export const toneClasses: Record<Tone, { soft: string; solid: string; text: string }> = {
  brand: { soft: 'bg-primary-soft text-primary', solid: 'bg-primary text-primary-foreground', text: 'text-primary' },
  gray: { soft: 'bg-muted text-muted-foreground', solid: 'bg-foreground text-background', text: 'text-muted-foreground' },
  blue: { soft: 'bg-info-soft text-info-fg', solid: 'bg-info text-white', text: 'text-info' },
  green: { soft: 'bg-success-soft text-success-fg', solid: 'bg-success text-white', text: 'text-success' },
  amber: { soft: 'bg-warning-soft text-warning-fg', solid: 'bg-warning text-white', text: 'text-warning' },
  red: { soft: 'bg-danger-soft text-danger-fg', solid: 'bg-danger text-white', text: 'text-danger' },
  violet: { soft: 'bg-violet-soft text-violet-fg', solid: 'bg-violet text-white', text: 'text-violet' },
}

const buttonBase =
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow] select-none disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0'
const buttonVariants = {
  /** Primary action (brand maroon). */
  primary: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 active:bg-primary/80',
  outline: 'border border-border-strong bg-surface text-foreground shadow-xs hover:border-foreground/40 hover:bg-surface-2',
  ghost: 'text-foreground hover:bg-muted',
  success: 'bg-success text-white shadow-xs hover:bg-success/90',
  warning: 'bg-warning text-white shadow-xs hover:bg-warning/90',
  danger: 'bg-danger text-white shadow-xs hover:bg-danger/90',
  dangerGhost: 'text-danger hover:bg-danger-soft',
  link: 'h-auto px-0 text-primary underline-offset-4 hover:underline',
}
const buttonSizes = {
  sm: 'h-8 px-3 text-[0.8125rem] pointer-coarse:min-h-10',
  md: 'h-9 px-4 pointer-coarse:min-h-11',
  lg: 'h-11 px-5 text-[0.9375rem]',
  icon: 'size-9 pointer-coarse:size-11',
  iconSm: 'size-8 pointer-coarse:size-10',
}
export type ButtonVariant = keyof typeof buttonVariants

export function buttonClass(variant: ButtonVariant = 'primary', size: keyof typeof buttonSizes = 'md', className?: string) {
  return cx(buttonBase, buttonVariants[variant], buttonSizes[size], className)
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant; size?: keyof typeof buttonSizes }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />
}

/**
 * Pill action that shows only its icon and slides its label open on hover or
 * keyboard focus (record header actions). The label stays available to screen
 * readers and as a tooltip on touch screens.
 */
const pillTones = {
  primary: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
  danger: 'border border-danger/40 text-danger hover:border-danger hover:bg-danger-soft',
  neutral: 'border border-border-strong bg-surface text-foreground hover:bg-muted',
  soft: 'bg-muted text-foreground hover:bg-border',
}
export type PillTone = keyof typeof pillTones

export function pillClass(tone: PillTone = 'neutral', className?: string) {
  return cx(
    'group/pill inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,padding] duration-200 select-none pointer-coarse:h-11 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
    pillTones[tone],
    className,
  )
}

export function PillLabel({ children, open = false }: { children: ReactNode; open?: boolean }) {
  return (
    <span
      className={cx(
        'grid transition-[grid-template-columns,opacity,margin] duration-200 ease-out',
        open
          ? 'ml-2 grid-cols-[1fr] opacity-100'
          : 'grid-cols-[0fr] opacity-0 group-hover/pill:ml-2 group-hover/pill:grid-cols-[1fr] group-hover/pill:opacity-100 group-focus-visible/pill:ml-2 group-focus-visible/pill:grid-cols-[1fr] group-focus-visible/pill:opacity-100',
      )}
    >
      <span className="overflow-hidden">{children}</span>
    </span>
  )
}

export function PillButton({
  tone = 'neutral',
  icon,
  label,
  open,
  className,
  type = 'button',
  ...props
}: Omit<ComponentProps<'button'>, 'children'> & { tone?: PillTone; icon: ReactNode; label: string; open?: boolean }) {
  return (
    <button type={type} aria-label={label} title={label} className={pillClass(tone, className)} {...props}>
      {icon}
      <PillLabel open={open}>{label}</PillLabel>
    </button>
  )
}

export function Badge({ tone = 'gray', dot = false, className, children }: { tone?: Tone; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span
      className={cx(
        'inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        toneClasses[tone].soft,
        className,
      )}
    >
      {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}
      <span className="truncate">{children}</span>
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx('skeleton rounded-md bg-muted', className)} />
}

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle aria-hidden="true" className={cx('size-4 animate-spin', className)} />
}

export function Notice({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: 'info' | 'success' | 'warning' | 'danger'
  title?: ReactNode
  children?: ReactNode
  className?: string
}) {
  const Icon = tone === 'success' ? CircleCheck : tone === 'info' ? Info : TriangleAlert
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cx(
        'flex gap-3 rounded-lg border px-4 py-3 text-sm',
        tone === 'info' && 'border-info/25 bg-info-soft',
        tone === 'success' && 'border-success/25 bg-success-soft',
        tone === 'warning' && 'border-warning/30 bg-warning-soft',
        tone === 'danger' && 'border-danger/30 bg-danger-soft',
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cx(
          'mt-0.5 size-4 shrink-0',
          tone === 'info' && 'text-info',
          tone === 'success' && 'text-success',
          tone === 'warning' && 'text-warning',
          tone === 'danger' && 'text-danger',
        )}
      />
      <div className="min-w-0 space-y-1 leading-6">
        {title && <p className="font-semibold text-foreground">{title}</p>}
        {children && <div className="text-foreground/80">{children}</div>}
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, hint, action }: { icon?: ReactNode; title: ReactNode; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon && (
        <div className="flex size-14 items-center justify-center rounded-2xl border bg-surface-2 text-muted-foreground [&_svg]:size-6">
          {icon}
        </div>
      )}
      <div className="space-y-1">
        <p className="text-base font-semibold">{title}</p>
        {hint && <p className="max-w-md text-sm text-muted-foreground">{hint}</p>}
      </div>
      {action}
    </div>
  )
}

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cx('rounded-xl border bg-surface shadow-xs', className)} {...props} />
}

export function CardHeader({
  title,
  description,
  actions,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4', className)}>
      <div className="min-w-0 space-y-0.5">
        <h2 className="text-base font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** Page container used by every Studio screen. */
export function Page({ children, wide = false, className }: { children: ReactNode; wide?: boolean; className?: string }) {
  return <div className={cx('mx-auto w-full space-y-6 px-4 py-6 sm:px-6 lg:py-8', wide ? 'max-w-[90rem]' : 'max-w-6xl', className)}>{children}</div>
}
