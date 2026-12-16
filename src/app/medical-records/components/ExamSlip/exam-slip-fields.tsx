import { useLayoutEffect, useRef, type ReactNode } from "react"

/** Ô nhập trên một dòng, in ra như dòng chấm điền tay. */
export function SlipInput({
  value,
  onChange,
  width,
  label,
  className = "",
}: {
  value: string
  onChange: (value: string) => void
  /** Độ rộng CSS, ví dụ "9em"; bỏ trống để giãn hết phần còn lại của dòng */
  width?: string
  label: string
  className?: string
}) {
  return (
    <input
      type="text"
      aria-label={label}
      className={`slip-input ${width ? "" : "slip-input-grow"} ${className}`}
      style={width ? { width } : undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

/** Ô nhập nhiều dòng kẻ sẵn; tự giãn theo nội dung để in không bị cắt chữ. */
export function SlipLines({
  value,
  onChange,
  rows,
  label,
}: {
  value: string
  onChange: (value: string) => void
  rows: number
  label: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    element.style.height = "auto"
    element.style.height = `${element.scrollHeight}px`
  }, [value])

  return (
    <textarea
      ref={ref}
      aria-label={label}
      className="slip-lines"
      rows={rows}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

/** Ô tick bấm được trên màn hình, in ra ô vuông có/không tô. */
export function SlipCheck({
  checked,
  onToggle,
  children,
}: {
  checked: boolean
  onToggle: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      className="check"
      onClick={onToggle}
    >
      <i className={checked ? "on" : ""} />
      {children}
    </button>
  )
}
