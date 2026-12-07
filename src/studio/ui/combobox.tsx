'use client'

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { cx } from './core'

export type ComboOption = { value: string; label: string; hint?: string; icon?: ReactNode }

/**
 * Searchable picker for one or many values (never a raw <select>). Keyboard:
 * arrows move, Enter picks, Esc closes.
 */
export function Combobox({
  id,
  options,
  value,
  onChange,
  multiple = false,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled,
  invalid,
  describedBy,
  loading,
}: {
  id?: string
  options: ComboOption[]
  value: string | string[] | null
  onChange: (value: string | string[] | null) => void
  multiple?: boolean
  placeholder: string
  searchPlaceholder: string
  emptyText: string
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  loading?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const listId = useId()
  const selected = useMemo(() => (multiple ? (Array.isArray(value) ? value : []) : value ? [String(value)] : []), [value, multiple])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? options.filter((o) => `${o.label} ${o.hint ?? ''}`.toLowerCase().includes(q)) : options
  }, [options, query])

  useEffect(() => {
    if (!open) return
    const onDown = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  function pick(option: ComboOption) {
    if (multiple) {
      const next = selected.includes(option.value) ? selected.filter((v) => v !== option.value) : [...selected, option.value]
      onChange(next)
    } else {
      onChange(option.value)
      setOpen(false)
    }
  }

  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v

  return (
    <div ref={box} className="relative">
      <div
        id={id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-disabled={disabled || undefined}
        data-open={open}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={(event) => {
          if (disabled) return
          if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
          }
          if (event.key === 'Escape') setOpen(false)
        }}
        className={cx('field-control flex cursor-pointer flex-wrap items-center gap-1.5 pr-9', disabled && 'cursor-not-allowed bg-muted')}
      >
        {selected.length === 0 && <span className="text-subtle-foreground">{loading ? '…' : placeholder}</span>}
        {!multiple && selected[0] && <span className="truncate">{labelOf(selected[0])}</span>}
        {multiple &&
          selected.map((v) => (
            <span key={v} className="inline-flex max-w-full items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-semibold">
              <span className="truncate">{labelOf(v)}</span>
              {!disabled && (
                <button
                  type="button"
                  aria-label={`× ${labelOf(v)}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    onChange(selected.filter((s) => s !== v))
                  }}
                  className="rounded hover:text-danger"
                >
                  <X aria-hidden="true" className="size-3" />
                </button>
              )}
            </span>
          ))}
        <ChevronDown aria-hidden="true" className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      {open && (
        <div className="animate-pop absolute z-50 mt-1.5 w-full min-w-56 rounded-lg border bg-surface p-1.5 shadow-lg">
          <div className="relative mb-1.5">
            <Search aria-hidden="true" className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-subtle-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setActive(0)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  setActive((i) => Math.min(i + 1, filtered.length - 1))
                }
                if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  setActive((i) => Math.max(i - 1, 0))
                }
                if (event.key === 'Enter' && filtered[active]) {
                  event.preventDefault()
                  pick(filtered[active])
                }
                if (event.key === 'Escape') setOpen(false)
              }}
              placeholder={searchPlaceholder}
              className="h-9 w-full rounded-md border bg-surface-2 pr-2 pl-8 text-sm outline-none focus:border-primary"
            />
          </div>
          <ul id={listId} role="listbox" aria-multiselectable={multiple || undefined} className="scroll-thin max-h-64 overflow-y-auto">
            {filtered.map((option, i) => {
              const isSelected = selected.includes(option.value)
              return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(option)}
                    className={cx('flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm', i === active && 'bg-muted')}
                  >
                    {option.icon}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{option.label}</span>
                      {option.hint && <span className="block truncate text-xs text-muted-foreground">{option.hint}</span>}
                    </span>
                    {isSelected && <Check aria-hidden="true" className="size-4 text-primary" />}
                  </button>
                </li>
              )
            })}
            {!filtered.length && <li className="px-2.5 py-3 text-sm text-muted-foreground">{emptyText}</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
