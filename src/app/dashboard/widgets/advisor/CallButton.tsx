import { Phone } from "lucide-react"

import { Button } from "@/components/ui/button"

/** Nút "Gọi" mở ứng dụng gọi điện (`tel:`), cao 36px. Không có số điện thoại thì không hiện. */
export function CallButton({
  phone,
  fullName,
}: {
  phone: string
  fullName: string
}) {
  // `tel:` chỉ nhận chữ số và dấu "+", bỏ khoảng trắng, dấu chấm, gạch nối.
  const number = phone.replace(/[^\d+]/g, "")
  if (!number) return null

  return (
    <Button asChild variant="outline" size="lg">
      <a href={`tel:${number}`} aria-label={`Gọi ${fullName}`}>
        <Phone aria-hidden="true" />
        Gọi
      </a>
    </Button>
  )
}
