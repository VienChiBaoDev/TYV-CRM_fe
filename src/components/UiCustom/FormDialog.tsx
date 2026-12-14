import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
  contentClassName?: string
  footerClassName?: string
  showCloseButton?: boolean
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  contentClassName,
  footerClassName,
  showCloseButton = true,
}: FormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        // overflow-visible: FormSelect không dùng portal, khung cuộn sẽ cắt dropdown — chỉ thân dialog cuộn
        className={cn(
          "flex flex-col overflow-visible sm:max-w-[560px]",
          contentClassName
        )}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>

        {/* -m-1 p-1: chừa chỗ cho viền focus của input khỏi bị cắt */}
        <div className="-m-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-1">
          {children}
        </div>

        {footer ? (
          <DialogFooter className={cn("shrink-0", footerClassName)}>
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
