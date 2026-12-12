import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { copyText } from "@/lib/copy-text"

/** Thời gian biểu tượng "Đã chép" hiện trước khi đổi lại biểu tượng sao chép. */
const COPIED_ICON_MS = 1500

/** Nút "Sao chép" chép số điện thoại như đang hiển thị (đã cắt khoảng trắng đầu cuối), cao 36px. Không có số điện thoại thì không hiện. */
export function CopyPhoneButton({
  phone,
  fullName,
}: {
  phone: string
  fullName: string
}) {
  const [copied, setCopied] = useState(false)
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const text = phone.trim()
  if (!text) return null

  async function handleClick() {
    if (!(await copyText(text))) {
      toast.error("Không sao chép được số điện thoại")
      return
    }
    toast.success(`Đã sao chép số ${text}`)
    setCopied(true)
    clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setCopied(false), COPIED_ICON_MS)
  }

  const Icon = copied ? Check : Copy
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      aria-label={`Sao chép số điện thoại ${fullName}`}
      onClick={() => void handleClick()}
    >
      <Icon aria-hidden="true" />
      Sao chép
    </Button>
  )
}
