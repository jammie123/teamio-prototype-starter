import { useState, type ReactNode } from 'react'
import type { StyleProps } from '../../lib/types'
import { CardCheckbox } from '../CardCheckbox'
import { JobModalFrame, type JobModalFrameProps } from './JobModalFrame'

export interface JobModalProductChoiceProps extends StyleProps {
  open?: JobModalFrameProps['open']
  defaultOpen?: JobModalFrameProps['defaultOpen']
  onOpenChange?: JobModalFrameProps['onOpenChange']
  title: string
  description?: string
  confirmLabel: string
  cancelLabel?: string
  trigger?: ReactNode
  onConfirm?: () => void
  cardTitle: string
  cardPerex?: string
  cardPrice?: string
  cardLogo?: ReactNode
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function JobModalProductChoice({
  open,
  defaultOpen,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  trigger,
  onConfirm,
  cardTitle,
  cardPerex,
  cardPrice,
  cardLogo,
  checked,
  defaultChecked = true,
  onCheckedChange,
  className,
}: JobModalProductChoiceProps) {
  const isControlled = checked !== undefined
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked)
  const isChecked = isControlled ? checked : uncontrolledChecked

  function setChecked(next: boolean) {
    if (!isControlled) {
      setUncontrolledChecked(next)
    }
    onCheckedChange?.(next)
  }

  return (
    <JobModalFrame
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel}
      trigger={trigger}
      confirmDisabled={!isChecked}
      onConfirm={onConfirm}
      titleClassName="tm-text-xl"
      className={className}
    >
      <CardCheckbox
        title={cardTitle}
        perex={cardPerex}
        price={cardPrice}
        logo={cardLogo}
        checked={isChecked}
        onCheckedChange={setChecked}
      />
    </JobModalFrame>
  )
}

JobModalProductChoice.displayName = 'JobModalProductChoice'
