import { telHref } from "./advisor-stats"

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
