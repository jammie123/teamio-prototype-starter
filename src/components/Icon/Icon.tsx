import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpToLine,
  Ban,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsLeft,
  ChevronsRight,
  CircleCheck,
  CircleHelp,
  CirclePlus,
  Columns3,
  Copy,
  Database,
  Download,
  Ellipsis,
  EllipsisVertical,
  ExternalLink,
  Eye,
  FileText,
  GripVertical,
  Hourglass,
  Home,
  Info,
  Lightbulb,
  Link2,
  ListChecks,
  Mail,
  Maximize2,
  Megaphone,
  Menu,
  MessageSquare,
  Minus,
  Paperclip,
  Pencil,
  Phone,
  Plus,
  Printer,
  RotateCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Trash2,
  User,
  X,
  type LucideIcon,
} from 'lucide-react'
import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import {
  AdvertisementDocIcon,
  AdvertisementIcon,
  AdvertisementPreviewIcon,
  AlertTriangleOutlineIcon,
  BulkActionsIcon,
  CalendarClockIcon,
  CandidateMoveIcon,
  ClockIcon,
  OpalIcon,
  SalaryIcon,
  SingleManTimeIcon,
  StopReasonIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  TranslateIcon,
  ViewOffIcon,
} from './customIcons'

const iconMap = {
  plus: Plus,
  'plus-circle': CirclePlus,
  check: Check,
  x: X,
  search: Search,
  info: Info,
  warning: AlertTriangle,
  eye: Eye,
  'external-link': ExternalLink,
  download: Download,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up-to-line': ArrowUpToLine,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevron-down': ChevronDown,
  'chevrons-left': ChevronsLeft,
  'chevrons-right': ChevronsRight,
  trash: Trash2,
  edit: Pencil,
  menu: Menu,
  'more-vertical': EllipsisVertical,
  'more-horizontal': Ellipsis,
  home: Home,
  'file-text': FileText,
  'list-checks': ListChecks,
  minus: Minus,
  user: User,
  briefcase: Briefcase,
  database: Database,
  calendar: Calendar,
  'calendar-clock': CalendarClockIcon,
  'bulk-actions': BulkActionsIcon,
  'bar-chart': BarChart3,
  mail: Mail,
  notification: Bell,
  maximize: Maximize2,
  megaphone: Megaphone,
  paperclip: Paperclip,
  star: Star,
  sparkles: Sparkles,
  lightbulb: Lightbulb,
  tag: Tag,
  phone: Phone,
  ban: Ban,
  'circle-check': CircleCheck,
  'circle-help': CircleHelp,
  'refresh-cw': RotateCw,
  'message-square': MessageSquare,
  'sliders-horizontal': SlidersHorizontal,
  'columns-3': Columns3,
  'grip-vertical': GripVertical,
  hourglass: Hourglass,
  copy: Copy,
  link: Link2,
  print: Printer,
} as const satisfies Record<string, LucideIcon>

const customIconMap = {
  advertisement: AdvertisementIcon,
  'advertisement-doc': AdvertisementDocIcon,
  'advertisement-preview': AdvertisementPreviewIcon,
  'alert-triangle-outline': AlertTriangleOutlineIcon,
  clock: ClockIcon,
  opal: OpalIcon,
  'single-man-time': SingleManTimeIcon,
  'candidate-move': CandidateMoveIcon,
  'thumb-up': ThumbUpIcon,
  'thumb-down': ThumbDownIcon,
  'stop-reason': StopReasonIcon,
  'view-off': ViewOffIcon,
  translate: TranslateIcon,
  salary: SalaryIcon,
} as const satisfies Record<string, LucideIcon>

export type KnownIconName = keyof typeof iconMap | keyof typeof customIconMap
export type IconName = KnownIconName | (string & {})

export interface IconProps extends StyleProps, Omit<HTMLAttributes<HTMLSpanElement>, 'color'> {
  name: IconName
  title?: string
  strokeWidth?: number
  /** Pixel size; when omitted, icon scales with `1em` via className. */
  size?: number
}

const FALLBACK_ICON = CircleHelp

function resolveIcon(name: IconName): {
  Icon: LucideIcon
  isFallback: boolean
  variant: 'stroke' | 'fill'
} {
  if (Object.prototype.hasOwnProperty.call(customIconMap, name)) {
    return {
      Icon: customIconMap[name as keyof typeof customIconMap],
      isFallback: false,
      variant: 'fill',
    }
  }
  if (Object.prototype.hasOwnProperty.call(iconMap, name)) {
    return { Icon: iconMap[name as keyof typeof iconMap], isFallback: false, variant: 'stroke' }
  }
  return { Icon: FALLBACK_ICON, isFallback: true, variant: 'stroke' }
}

export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { name, className, title, strokeWidth, size, ...rest },
  ref,
) {
  const { Icon: SvgIcon, isFallback, variant } = resolveIcon(name)

  return (
    <span
      ref={ref}
      data-testid="icon"
      data-icon-name={name}
      data-icon-fallback={isFallback ? 'true' : undefined}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn('tm-inline-flex', 'tm-items-center', 'tm-leading-none', className)}
      {...rest}
    >
      {'\u200B'}
      <SvgIcon
        aria-hidden="true"
        className={cn(
          'tm-inline-block',
          size === undefined && 'tm-h-[1em] tm-w-[1em]',
          variant === 'fill' ? 'tm-fill-current' : 'tm-stroke-current',
        )}
        style={size !== undefined ? { width: size, height: size } : undefined}
        focusable="false"
        strokeWidth={variant === 'fill' ? undefined : strokeWidth}
      />
    </span>
  )
})

Icon.displayName = 'Icon'
