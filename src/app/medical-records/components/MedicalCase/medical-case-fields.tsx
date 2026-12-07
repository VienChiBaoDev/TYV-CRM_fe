import { useCallback, useEffect, useRef } from "react"

export function Field({
  value,
  onChange,
  className = "",
  placeholder = "...................",
  style,
}: {
  value: string
  onChange: (v: string) => void
  className?: string
  placeholder?: string
  style?: React.CSSProperties
}) {
  return (
    <input
      type="text"
      className={`mc-field ${className}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={style}
    />
  )
}

export function TextArea({
  value,
  onChange,
  placeholder = "...................",
  rows = 2,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  rows?: number
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  const handleInput = useCallback(() => {
    const el = ref.current
    if (el) {
      el.style.height = "auto"
      el.style.height = el.scrollHeight + "px"
    }
  }, [])

  // Giãn chiều cao khi nạp dữ liệu đã lưu, tránh bị cắt chữ lúc in
  useEffect(() => {
    handleInput()
  }, [value, handleInput])

  return (
    <textarea
      ref={ref}
      className="mc-textarea"
      value={value}
      onChange={(e) => {
        onChange(e.target.value)
        handleInput()
      }}
      placeholder={placeholder}
      rows={rows}
    />
  )
}
