/** Đường dẫn `tel:` của số điện thoại (chỉ giữ chữ số và dấu "+"); không có chữ số nào thì `null`. */
function telHref(phone: string): string | null {
  const number = phone.replace(/[^\d+]/g, "")
  return number ? `tel:${number}` : null
}

/** Số điện thoại bấm để gọi (`tel:`), cao tối thiểu 36px để chạm dễ trên điện thoại. Không có số thì hiện "—", không có link. */
export function PhoneLink({ phone }: { phone: string }) {
  const href = telHref(phone)
  if (!href) return <span className="text-muted-foreground">—</span>

  return (
    <a
      href={href}
      className="inline-flex min-h-9 items-center tabular-nums hover:underline"
    >
      {phone}
    </a>
  )
}
