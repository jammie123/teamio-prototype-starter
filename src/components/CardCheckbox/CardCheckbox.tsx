import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Card } from '../Card'
import { Checkbox } from '../Checkbox'

export interface CardCheckboxProps
  extends StyleProps,
    Pick<InputHTMLAttributes<HTMLInputElement>, 'name' | 'id'> {
  title: string
  perex?: string
  /** Optional price/credits line, e.g. "3 kredity". */
  price?: string
  logo?: ReactNode
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  isDisabled?: boolean
}

export const CardCheckbox = forwardRef<HTMLInputElement, CardCheckboxProps>(function CardCheckbox(
  {
    title,
    perex,
    price,
    logo,
    checked,
    defaultChecked,
    onCheckedChange,
    isDisabled = false,
    name,
    id,
    className,
  },
  ref,
) {
  const isControlled = checked !== undefined
  const [uncontrolledChecked, setUncontrolledChecked] = useState(Boolean(defaultChecked))
  const isChecked = isControlled ? checked : uncontrolledChecked
  const inactive = Boolean(isDisabled)

  function handleCheckedChange(next: boolean) {
    if (inactive) {
      return
    }

    if (!isControlled) {
      setUncontrolledChecked(next)
    }
    onCheckedChange?.(next)
  }

  return (
    <Card
      as="div"
      data-testid="card-checkbox"
      className={cn(
        'tm-p-0',
        'tm-transition-colors',
        isChecked
          ? 'tm-border-action-selected-default !tm-border-action-selected-default tm-bg-interactive-active'
          : 'tm-border-primary !tm-border-primary',
        inactive
          ? 'tm-cursor-not-allowed tm-opacity-50 tm-pointer-events-none'
          : 'hover:tm-bg-interactive-active',
        className,
      )}
    >
      <label
        className={cn(
          'tm-flex',
          'tm-cursor-pointer',
          'tm-items-start',
          'tm-gap-3',
          'tm-p-4',
          inactive && 'tm-cursor-not-allowed',
        )}
      >
        {logo ? <span className="tm-mt-0.5 tm-shrink-0">{logo}</span> : null}
        <span className="tm-flex tm-min-w-0 tm-flex-1 tm-flex-col tm-gap-1">
          <span className="tm-text-base tm-font-medium tm-text-primary-default">{title}</span>
          {perex ? <span className="tm-text-sm tm-text-secondary-default">{perex}</span> : null}
          {price ? <span className="tm-text-sm tm-text-primary-default">{price}</span> : null}
        </span>
        <Checkbox
          ref={ref}
          id={id}
          name={name}
          checked={isChecked}
          disabled={inactive}
          aria-label={title}
          onChange={(event) => handleCheckedChange(event.target.checked)}
          className={cn('tm-shrink-0', inactive && '!tm-opacity-100')}
        />
      </label>
    </Card>
  )
})

CardCheckbox.displayName = 'CardCheckbox'
