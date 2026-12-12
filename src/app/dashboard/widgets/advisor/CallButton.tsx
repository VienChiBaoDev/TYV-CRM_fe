import { Phone } from "lucide-react"

import { Button } from "@/components/ui/button"
import { telHref } from "./advisor-stats"

/** Nút "Gọi" mở ứng dụng gọi điện (`tel:`), cao 36px. Không có số điện thoại thì không hiện. */
export function CallButton({
  phone,
  fullName,
}: {
  phone: string
  fullName: string
}) {
  const href = telHref(phone)
  if (!href) return null

  return (
    <Button asChild variant="outline" size="lg">
      <a href={href} aria-label={`Gọi ${fullName}`}>
        <Phone aria-hidden="true" />
        Gọi
      </a>
    </Button>
  )
}
