import { z } from "zod"

import {
  ALL_PERMISSION_CODES,
  getRoleDefaultPermissions,
} from "@/constants/permissions"

import { ROLE_TYPES } from "../types/role"

export const roleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên vai trò")
    .max(100, "Tên vai trò tối đa 100 ký tự"),
  description: z.string().trim().max(500, "Mô tả tối đa 500 ký tự"),
  type: z.enum(ROLE_TYPES, { message: "Vui lòng chọn loại" }),
  permissionCodes: z.array(z.enum(ALL_PERMISSION_CODES)),
})

export type RoleFormInput = z.input<typeof roleFormSchema>
export type RoleFormValues = z.output<typeof roleFormSchema>

export const roleFormDefaultValues: RoleFormInput = {
  name: "",
  description: "",
  type: "STAFF",
  permissionCodes: getRoleDefaultPermissions("STAFF"),
}
