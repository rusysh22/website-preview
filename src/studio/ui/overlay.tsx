'use client'

import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { Button, cx, type ButtonVariant } from './core'

/* ───────────── Tooltip & InfoTip ───────────── */

export function Tooltip({ content, children }: { content: ReactNode; children: ReactElement<Record<string, unknown>> }) {
  const id = useId()
  const [tip, setTip] = useState<{ rect: DOMRect; container: HTMLElement } | null>(null)
  // Measured on show (event time), so render never reads the ref. Inside a modal <dialog> the
  // tooltip is portalled into the dialog, otherwise the top layer would hide it.
  const show = (event: { currentTarget: EventTarget }) => {
    const el = event.currentTarget as HTMLElement
    setTip({ rect: el.getBoundingClientRect(), container: (el.closest('dialog') as HTMLElement | null) ?? document.body })
  }
  const hide = () => setTip(null)
  const rect = tip?.rect ?? null
  if (!isValidElement(children)) return children
  const trigger = cloneElement(children, {
    'aria-describedby': rect ? id : (children.props['aria-describedby'] as string | undefined),
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide()
    },
  })
  const above = rect && rect.top > 120
  const container = tip?.container ?? null
  return (
    <>
      {trigger}
      {rect &&
        container &&
        createPortal(
          <div
            id={id}
            role="tooltip"
            style={{
              position: 'fixed',
              left: Math.max(8, Math.min(rect.left + rect.width / 2 - 140, window.innerWidth - 288)),
              ...(above ? { bottom: window.innerHeight - rect.top + 8 } : { top: rect.bottom + 8 }),
            }}
            className="animate-pop pointer-events-none z-[90] w-[280px] rounded-lg bg-foreground px-3 py-2 text-xs leading-5 text-background shadow-lg"
          >
            {content}
          </div>,
          container,
        )}
    </>
  )
}

/** Standard help: functional meaning first, technical name second. */
export function InfoTip({
  functional,
  technical,
  label,
  technicalLabel,
  describedBy,
}: {
  functional: ReactNode
  technical?: string
  label: string
  technicalLabel: string
  describedBy?: string
}) {
  return (
    <Tooltip
      content={
        <span className="block space-y-1.5">
          {functional && <span className="block">{functional}</span>}
          {technical && (
            <span className="block border-t border-background/20 pt-1.5 text-background/70">
              {technicalLabel}: <code className="font-mono text-background">{technical}</code>
            </span>
          )}
        </span>
      }
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={describedBy}
        onClick={(event) => event.preventDefault()}
        className="mt-0.5 inline-flex size-4 shrink-0 cursor-help items-center justify-center rounded-full text-subtle-foreground transition-colors hover:text-primary focus-visible:text-primary"
      >
        <Info aria-hidden="true" className="size-3.5" />
      </button>
    </Tooltip>
  )
}

/* ───────────── Toasts ───────────── */

type Toast = { id: number; message: ReactNode; tone: 'success' | 'info' | 'error' }
type ToastApi = { success: (m: ReactNode) => void; info: (m: ReactNode) => void; error: (m: ReactNode) => void }
const ToastContext = createContext<ToastApi | null>(null)
const noop: ToastApi = { success: () => undefined, info: () => undefined, error: () => undefined }

export function useToast(): ToastApi {
  return useContext(ToastContext) ?? noop
}

export function ToastProvider({ children, closeLabel }: { children: ReactNode; closeLabel: string }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)
  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), [])
  const push = useCallback(
    (tone: Toast['tone'], message: ReactNode) => {
      const id = ++seq.current
      setToasts((all) => [...all.slice(-3), { id, tone, message }])
      window.setTimeout(() => dismiss(id), tone === 'error' ? 8000 : 4000)
    },
    [dismiss],
  )
  const api = useMemo<ToastApi>(
    () => ({ success: (m) => push('success', m), info: (m) => push('info', m), error: (m) => push('error', m) }),
    [push],
  )
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-3 bottom-4 z-[80] flex w-[min(24rem,calc(100%-1.5rem))] flex-col gap-2"
      >
        {toasts.map((toast) => {
          const Icon = toast.tone === 'success' ? CircleCheck : toast.tone === 'error' ? TriangleAlert : Info
          return (
            <div
              key={toast.id}
              role={toast.tone === 'error' ? 'alert' : 'status'}
              className={cx(
                'animate-pop pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg',
                toast.tone === 'error' ? 'border-danger bg-danger text-white' : 'bg-surface',
              )}
            >
              <Icon aria-hidden="true" className={cx('mt-0.5 size-4 shrink-0', toast.tone === 'success' && 'text-success')} />
              <div className="min-w-0 flex-1 leading-5">{toast.message}</div>
              <button type="button" aria-label={closeLabel} onClick={() => dismiss(toast.id)} className="-m-1 rounded p-1 opacity-70 hover:opacity-100">
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

/* ───────────── Dialogs ───────────── */

export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg' | 'xl'
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      className={cx(
        'm-auto w-[min(100%-1.5rem,var(--w))] rounded-xl border bg-surface p-0 text-foreground shadow-lg backdrop:backdrop-blur-[1px]',
        size === 'md' && '[--w:28rem]',
        size === 'lg' && '[--w:40rem]',
        size === 'xl' && '[--w:60rem]',
      )}
    >
      {open && (
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
            <h2 className="text-base font-semibold">{title}</h2>
            <button type="button" onClick={onClose} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted" aria-label="×">
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          <div className="scroll-thin flex-1 overflow-y-auto px-5 py-4 text-sm">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t px-5 py-3">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  tone = 'danger',
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: ReactNode
  body: ReactNode
  confirmLabel: string
  cancelLabel: string
  tone?: ButtonVariant
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={tone} onClick={onConfirm} disabled={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-muted-foreground">{body}</p>
    </Dialog>
  )
}

/* ───────────── Popover menu ───────────── */

export function Popover({
  trigger,
  children,
  align = 'end',
  width = 240,
  label,
  role = 'menu',
  scroll = true,
}: {
  trigger: (props: { toggle: (event: { currentTarget: EventTarget }) => void; 'aria-expanded': boolean; 'aria-haspopup': 'menu' | 'dialog' }) => ReactNode
  children: (close: () => void) => ReactNode
  align?: 'start' | 'end'
  width?: number
  label: string
  /** `dialog` for panels with form controls (filters), `menu` for action lists. */
  role?: 'menu' | 'dialog'
  /** Set false when the panel holds dropdowns that must overflow it. */
  scroll?: boolean
}) {
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setPos(null), [])
  // Rendered in a fixed-position portal so tables with overflow (scroll areas) never clip it.
  // Measured from the clicked trigger at event time (render never reads a ref).
  const toggle = (event: { currentTarget: EventTarget }) => {
    if (pos) return setPos(null)
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    const w = Math.min(width, window.innerWidth - 16)
    const left = align === 'end' ? rect.right - w : rect.left
    const x = Math.max(8, Math.min(left, window.innerWidth - w - 8))
    // Open upwards when the trigger sits near the bottom (e.g. the floating bulk bar).
    const below = window.innerHeight - rect.bottom
    setPos(below < 280 && rect.top > below ? { bottom: window.innerHeight - rect.top + 6, left: x } : { top: rect.bottom + 6, left: x })
  }
  useEffect(() => {
    if (!pos) return
    const inside = (target: EventTarget | null) =>
      target instanceof Node && (box.current?.contains(target) || panel.current?.contains(target) || (target as Element).closest?.('[data-popover-keep]'))
    const onDown = (event: MouseEvent) => !inside(event.target) && close()
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    const onScroll = (event: Event) => !inside(event.target) && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', close)
    }
  }, [pos, close])
  return (
    <div ref={box} className="relative inline-flex">
      {trigger({ toggle, 'aria-expanded': Boolean(pos), 'aria-haspopup': role })}
      {pos &&
        createPortal(
          <div
            ref={panel}
            role={role}
            aria-label={label}
            style={{ position: 'fixed', top: pos.top, bottom: pos.bottom, left: pos.left, width: Math.min(width, window.innerWidth - 16) }}
            className={cx(
              'animate-pop z-[70] rounded-lg border bg-surface p-1.5 text-foreground shadow-lg',
              scroll && 'scroll-thin max-h-[min(70dvh,32rem)] overflow-y-auto',
            )}
          >
            {children(close)}
          </div>,
          document.body,
        )}
    </div>
  )
}

export function MenuItem({
  icon,
  children,
  onSelect,
  href,
  danger,
  checked,
}: {
  icon?: ReactNode
  children: ReactNode
  onSelect?: () => void
  href?: string
  danger?: boolean
  checked?: boolean
}) {
  const className = cx(
    'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors [&_svg]:size-4',
    danger ? 'text-danger hover:bg-danger-soft' : 'hover:bg-muted',
    checked && 'font-semibold',
  )
  if (href)
    return (
      <a role="menuitem" href={href} className={className} target={href.startsWith('http') || href.startsWith('/admin') || href === '/' ? '_blank' : undefined} rel="noreferrer">
        {icon}
        {children}
      </a>
    )
  return (
    <button type="button" role="menuitem" onClick={onSelect} className={className}>
      {icon}
      {children}
    </button>
  )
}

export function MenuSeparator() {
  return <div role="separator" className="my-1 h-px bg-border" />
}
