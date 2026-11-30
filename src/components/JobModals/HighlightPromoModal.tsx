import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Button } from '../Button'
import { Icon, type IconName } from '../Icon'
import { Link } from '../Link'
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalFooter,
  ModalTrigger,
  type ModalProps,
} from '../Modal'
import { Radio } from '../Radio'
import { JOB_MODAL_CLOSE_ARIA_LABEL } from './JobModalFrame'
import { JOB_MODAL_COPY } from './jobModalCopy'

export type HighlightPromoChoice = 'top' | 'highlight'

export interface HighlightPromoModalProps extends StyleProps {
  open?: ModalProps['open']
  defaultOpen?: ModalProps['defaultOpen']
  onOpenChange?: ModalProps['onOpenChange']
  trigger?: ReactNode
  /** Selected option (controlled). */
  choice?: HighlightPromoChoice
  defaultChoice?: HighlightPromoChoice
  onChoiceChange?: (choice: HighlightPromoChoice) => void
  /** Primary button; the dialog closes afterwards. Follow-up flow (boost / top) is up to the caller. */
  onConfirm?: (choice: HighlightPromoChoice) => void
  /** "Později"; the dialog closes afterwards. */
  onLater?: () => void
  onEditText?: () => void
  onFillSalary?: () => void
  onCompareSalary?: () => void
}

const COPY = JOB_MODAL_COPY.highlightPromo

const CHOICES: HighlightPromoChoice[] = ['top', 'highlight']

function ChoiceCard({
  id,
  checked,
  onSelect,
}: {
  id: HighlightPromoChoice
  checked: boolean
  onSelect: (choice: HighlightPromoChoice) => void
}) {
  const copy = COPY.choices[id]

  return (
    <label
      data-testid={`highlight-promo-choice-${id}`}
      className={cn(
        'tm-flex',
        'tm-cursor-pointer',
        'tm-items-start',
        'tm-gap-3',
        'tm-rounded',
        'tm-border',
        'tm-border-solid',
        'tm-bg-basic',
        'tm-p-3',
        'tm-transition-colors',
        checked ? 'tm-border-action-selected-default' : 'tm-border-primary hover:tm-bg-interactive-hover',
      )}
    >
      <span className="tm-flex tm-min-w-0 tm-flex-1 tm-flex-col tm-gap-0.5">
        <span className="tm-text-sm tm-font-medium tm-text-primary-default">{copy.title}</span>
        <span className="tm-text-13 tm-text-secondary-default">{copy.description}</span>
      </span>
      <Radio
        name="highlight-promo-choice"
        value={id}
        checked={checked}
        onChange={() => onSelect(id)}
        className="tm-shrink-0"
      />
    </label>
  )
}

function TipRow({
  id,
  icon,
  action,
  onAction,
  hasDivider,
}: {
  id: keyof typeof COPY.tips
  icon: IconName
  action: string
  onAction?: () => void
  hasDivider: boolean
}) {
  const copy = COPY.tips[id]

  return (
    <li
      data-testid={`highlight-promo-tip-${id}`}
      className={cn(
        'tm-flex',
        'tm-items-center',
        'tm-gap-3',
        'tm-py-3',
        hasDivider && 'tm-border-0 tm-border-t tm-border-solid tm-border-secondary',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'tm-inline-flex',
          'tm-size-8',
          'tm-shrink-0',
          'tm-items-center',
          'tm-justify-center',
          'tm-rounded-full',
          'tm-text-base',
          'tm-bg-cover-light',
          'tm-text-secondary-default',
        )}
      >
        <Icon name={icon} />
      </span>
      <span className="tm-flex tm-min-w-0 tm-flex-1 tm-flex-col">
        <span className="tm-text-sm tm-text-primary-default">{copy.title}</span>
        <span className="tm-text-13 tm-text-secondary-default">{copy.description}</span>
      </span>
      <Link className="tm-shrink-0 tm-text-sm tm-font-medium" onClick={onAction}>
        {action}
      </Link>
    </li>
  )
}

/**
 * "Získejte víc reakcí": offers to highlight or top the advertisement, with free tips
 * to try first. Opened from the "Máte málo reakcí?" button in the job card.
 */
export function HighlightPromoModal({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  choice,
  defaultChoice = 'highlight',
  onChoiceChange,
  onConfirm,
  onLater,
  onEditText,
  onFillSalary,
  onCompareSalary,
  className,
}: HighlightPromoModalProps) {
  const isControlled = choice !== undefined
  const [uncontrolledChoice, setUncontrolledChoice] = useState<HighlightPromoChoice>(defaultChoice)
  const selected = isControlled ? choice : uncontrolledChoice

  function select(next: HighlightPromoChoice) {
    if (!isControlled) {
      setUncontrolledChoice(next)
    }
    onChoiceChange?.(next)
  }

  return (
    <Modal open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger ? <ModalTrigger asChild>{trigger}</ModalTrigger> : null}
      <ModalContent data-testid="highlight-promo-modal" className={className}>
        <div className="tm-flex tm-items-center tm-gap-3 tm-border-0 tm-border-b tm-border-solid tm-border-secondary tm-py-4 tm-pl-6 tm-pr-14">
          <span
            aria-hidden="true"
            className="tm-inline-flex tm-size-10 tm-shrink-0 tm-items-center tm-justify-center tm-rounded-full tm-bg-action-warning-hover tm-text-xl tm-text-emotion-warning-emphasis"
          >
            <Icon name="lightbulb" />
          </span>
          <DialogPrimitive.Title className="tm-m-0 tm-font-inherit tm-text-base tm-font-medium">
            {COPY.title}
          </DialogPrimitive.Title>
        </div>
        <ModalClose aria-label={JOB_MODAL_CLOSE_ARIA_LABEL} className="!tm-top-5" />
        <ModalBody className="tm-flex tm-min-h-0 tm-max-h-[calc(100vh-14rem)] tm-flex-col tm-gap-4 tm-overflow-y-auto tm-py-4">
          <DialogPrimitive.Description className="tm-m-0 tm-text-sm tm-text-secondary-default">
            {COPY.description}
          </DialogPrimitive.Description>
          <div role="radiogroup" aria-label={COPY.title} className="tm-flex tm-flex-col tm-gap-3">
            {CHOICES.map((id) => (
              <ChoiceCard key={id} id={id} checked={selected === id} onSelect={select} />
            ))}
          </div>
          <section className="tm-flex tm-flex-col">
            <h3 className="tm-m-0 tm-text-sm tm-font-normal tm-text-secondary-default">
              {COPY.tipsTitle}
            </h3>
            <ul className="tm-m-0 tm-flex tm-list-none tm-flex-col tm-p-0">
              <TipRow
                id="editText"
                icon="file-text"
                action={COPY.tips.editText.action}
                onAction={onEditText}
                hasDivider={false}
              />
              <TipRow
                id="fillSalary"
                icon="salary"
                action={COPY.tips.fillSalary.action}
                onAction={onFillSalary}
                hasDivider
              />
              <TipRow
                id="compareSalary"
                icon="bar-chart"
                action={COPY.tips.compareSalary.action}
                onAction={onCompareSalary}
                hasDivider
              />
            </ul>
          </section>
        </ModalBody>
        <ModalFooter className="tm-shrink-0 tm-items-center tm-justify-end tm-border-0 tm-border-t tm-border-solid tm-border-secondary tm-bg-basic">
          <ModalClose asChild aria-label={COPY.later}>
            <Button variant="secondary" onClick={onLater}>
              {COPY.later}
            </Button>
          </ModalClose>
          <ModalClose asChild aria-label={COPY.choices[selected].confirm}>
            <Button data-testid="highlight-promo-confirm" onClick={() => onConfirm?.(selected)}>
              {COPY.choices[selected].confirm}
            </Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

HighlightPromoModal.displayName = 'HighlightPromoModal'
