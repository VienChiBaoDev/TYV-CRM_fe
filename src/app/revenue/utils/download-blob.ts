import axios from "axios"

import { getApiErrorMessage } from "@/app/medical-records/mappers/map-visit-request"

/** Tải Blob về máy với tên file cho trước. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

/**
 * Thông điệp lỗi của request `responseType: "blob"`: body lỗi JSON của BE cũng về dạng Blob, phải
 * đọc ra trước, nếu không người dùng thấy "[object Blob]".
 */
export async function readBlobErrorMessage(error: unknown): Promise<string> {
  if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
    try {
      const body = JSON.parse(await error.response.data.text()) as { message?: unknown }
      if (typeof body.message === "string") return body.message
      if (Array.isArray(body.message)) return body.message.join(", ")
    } catch {
      // Không phải JSON: dùng thông điệp chung bên dưới.
    }
  }
  return getApiErrorMessage(error)
}
