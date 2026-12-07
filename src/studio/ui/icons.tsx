import { createElement } from 'react'
import {
  Briefcase,
  Circle,
  HeartHandshake,
  House,
  Images,
  Inbox,
  Mountain,
  Package,
  PanelsTopLeft,
  Settings,
  SlidersHorizontal,
  Store,
  Tags,
  Users,
  type LucideIcon,
} from 'lucide-react'

/**
 * Icon names used in the config (studio/modules.ts and `custom.studio.icon`).
 * Add an icon here once, then reference it by name from the config.
 */
const icons: Record<string, LucideIcon> = {
  Briefcase,
  HeartHandshake,
  House,
  Images,
  Inbox,
  Mountain,
  Package,
  PanelsTopLeft,
  Settings,
  SlidersHorizontal,
  Store,
  Tags,
  Users,
}

export function iconFor(name: string | undefined): LucideIcon {
  return (name && icons[name]) || Circle
}

export function Icon({ name, className }: { name: string | undefined; className?: string }) {
  return createElement(iconFor(name), { 'aria-hidden': true, className })
}
