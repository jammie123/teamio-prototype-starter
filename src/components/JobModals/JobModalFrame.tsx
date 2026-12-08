import * as DialogPrimitive from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import type { StyleProps } from '../../lib/types'
import { Button } from '../Button'
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalFooter,
  ModalTrigger,
  type ModalProps,
  type ModalSize,
} from '../Modal'

export const JOB_MODAL_CANCEL_LABEL = 'Zrušit'
export const JOB_MODAL_CLOSE_ARIA_LABEL = 'Zavřít dialog'

export interface JobModalFrameProps extends StyleProps {
  open?: ModalProps['open']
  defaultOpen?: ModalProps['defaultOpen']
  onOpenChange?: ModalProps['onOpenChange']
  title: string
  description?: string
  children: ReactNode
  confirmLabel: string
  confirmDisabled?: boolean
  onConfirm?: () => void
  cancelLabel?: string
  trigger?: ReactNode
  size?: ModalSize
  footerEnd?: ReactNode
  titleClassName?: string
}

export function JobModalFrame({
  open,
  defaultOpen,
  onOpenChange,
  title,
  description,
  children,
  confirmLabel,
  confirmDisabled = false,
  onConfirm,
  cancelLabel = JOB_MODAL_CANCEL_LABEL,
  trigger,
  size = 'default',
  footerEnd,
  titleClassName,
  className,
}: JobModalFrameProps) {
  return (
    <Modal open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger ? <ModalTrigger asChild>{trigger}</ModalTrigger> : null}
      <ModalContent size={size} className={className}>
        <div className="tm-p-6 tm-pr-14">
          <DialogPrimitive.Title
            className={cn('tm-m-0 tm-font-inherit tm-font-semibold', titleClassName)}
          >
            {title}
          </DialogPrimitive.Title>
          {description ? (
            <DialogPrimitive.Description className="tm-m-0 tm-mt-1 tm-text-sm tm-leading-normal tm-text-secondary-default">
              {description}
            </DialogPrimitive.Description>
          ) : null}
        </div>
        <ModalClose aria-label={JOB_MODAL_CLOSE_ARIA_LABEL} />
        <ModalBody className="tm-flex tm-min-h-0 tm-max-h-[calc(100vh-10rem)] tm-flex-col tm-gap-2 tm-overflow-y-auto tm-py-2">
          {children}
        </ModalBody>
        <ModalFooter className="tm-shrink-0 tm-items-center tm-bg-basic sm:tm-justify-between">
          <span className="tm-flex tm-flex-wrap tm-items-center tm-gap-3 sm:tm-gap-x-4">
            <Button isDisabled={confirmDisabled} onClick={onConfirm}>
              {confirmLabel}
            </Button>
            <ModalClose asChild aria-label={cancelLabel}>
              <Button variant="secondary">{cancelLabel}</Button>
            </ModalClose>
          </span>
          {footerEnd ? (
            <span className="tm-ml-auto tm-text-sm tm-whitespace-nowrap tm-text-primary-default">
              {footerEnd}
            </span>
          ) : null}
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

JobModalFrame.displayName = 'JobModalFrame'
