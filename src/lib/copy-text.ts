/**
 * Chép văn bản vào clipboard, trả `true` khi chép được.
 * Dùng `navigator.clipboard` khi trang chạy ở ngữ cảnh an toàn (https hoặc localhost); ngược lại (ví dụ mở bằng
 * http qua IP trong mạng LAN, nơi `navigator.clipboard` không có) hoặc khi trình duyệt từ chối thì chép qua
 * `<textarea>` ẩn và `document.execCommand("copy")`.
 */
export async function copyText(text: string): Promise<boolean> {
  if (window.isSecureContext && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Bị từ chối quyền: thử cách dự phòng bên dưới.
    }
  }
  return copyWithTextarea(text)
}

function copyWithTextarea(text: string): boolean {
  const previouslyFocused = document.activeElement
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.setAttribute("aria-hidden", "true")
  area.style.position = "fixed"
  area.style.top = "0"
  area.style.left = "0"
  area.style.opacity = "0"
  document.body.appendChild(area)
  try {
    area.select()
    area.setSelectionRange(0, text.length)
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    area.remove()
    if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
  }
}
