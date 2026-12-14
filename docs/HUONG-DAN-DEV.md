# Hướng dẫn phát triển — Thượng Y Viên CRM

Tài liệu kỹ thuật cho developer làm việc với hệ thống CRM phòng khám Đông Y.

| Repo     | Path         | Vai trò                         |
| -------- | ------------ | ------------------------------- |
| Frontend | `TYV-CRM_fe` | Vite + React 19 SPA             |
| Backend  | `TYV-CRM_be` | NestJS 11 + Prisma + PostgreSQL |

Tài liệu người dùng cuối: [`HUONG-DAN-SU-DUNG.md`](./HUONG-DAN-SU-DUNG.md).

---

## Mục lục

1. [Tổng quan kiến trúc](#1-tổng-quan-kiến-trúc)
2. [Yêu cầu môi trường](#2-yêu-cầu-môi-trường)
3. [Chạy local](#3-chạy-local)
4. [Biến môi trường](#4-biến-môi-trường)
5. [Auth & session (cookie JWT)](#5-auth--session-cookie-jwt)
6. [Backend — NestJS](#6-backend--nestjs)
7. [Frontend — React](#7-frontend--react)
8. [API map FE ↔ BE](#8-api-map-fe--be)
9. [Database (Prisma)](#9-database-prisma)
10. [Phân quyền & scope cơ sở](#10-phân-quyền--scope-cơ-sở)
11. [Quy ước code](#11-quy-ước-code)
12. [Thêm tính năng mới (checklist)](#12-thêm-tính-năng-mới-checklist)
13. [Testing](#13-testing)
14. [Deploy](#14-deploy)
15. [Debug thường gặp](#15-debug-thường-gặp)
16. [Drift cần biết](#16-drift-cần-biết)
17. [Dashboard (ô theo vai trò)](#17-dashboard-ô-theo-vai-trò)

---

## 1. Tổng quan kiến trúc

```
┌─────────────────────┐         cookie httpOnly          ┌──────────────────────┐
│  TYV-CRM_fe         │  ────── access_token ──────────► │  TYV-CRM_be          │
│  Vite :5173         │     credentials: include         │  NestJS :3003        │
│  React 19           │ ◄──── JSON (no token in body) ── │  JwtAuthGuard global │
│  TanStack Query     │                                  │  Prisma → Postgres   │
│  Zustand (user/clinic)                                 │  Supabase Storage    │
└─────────────────────┘                                  └──────────────────────┘
```

**Luồng nghiệp vụ chính**

```
Patient → MedicalVisit / MedicalCase
       → PatientServiceRecord → PatientTreatmentSession (+ consumables)
       → PatientPayment
Appointment / StaffShift / FollowUp (clinic-scoped)
Catalog: ServiceGroup, CatalogService, Medicine, Formula, Consumable
Admin: Staff, Clinic, BankAccount
```

Không có API prefix (`/api`). CORS `credentials: true`. FE và BE khác origin (dev và Cloud Run).

---

## 2. Yêu cầu môi trường

| Tool            | Gợi ý                                            |
| --------------- | ------------------------------------------------ |
| Node.js         | 20+ (Docker BE dùng `node:20-alpine`)            |
| Package manager | `pnpm` hoặc `npm` (cả hai repo có lockfile)      |
| PostgreSQL      | 16 (local qua `docker-compose` BE) hoặc Supabase |
| Browser         | Chromium-based để debug cookie                   |

---

## 3. Chạy local

### 3.1. Backend (`TYV-CRM_be`)

```bash
cd TYV-CRM_be

# Postgres local (tuỳ chọn)
docker compose up -d

# Cài deps (postinstall chạy prisma generate)
pnpm install   # hoặc npm ci

# .env — xem mục 4
cp .env   # tự tạo nếu chưa có (không có .env.example)

# Migrate — LUÔN dùng migrate, KHÔNG db push trên DB dùng chung
npx prisma migrate dev

# Seed nhân sự demo (admin/doctor/assistant/staff @tyv.vn / 123456)
pnpm run seed:staff

# Dev server
pnpm run start:dev
# → http://localhost:3003
```

**Scripts quan trọng**

| Script                       | Lệnh                            |
| ---------------------------- | ------------------------------- |
| `start:dev`                  | `nest start --watch`            |
| `build`                      | `prisma generate && nest build` |
| `start:prod`                 | `node dist/main`                |
| `prisma:migrate`             | `prisma migrate dev`            |
| `prisma:studio`              | Prisma Studio                   |
| `prisma:seed` / `seed:staff` | Seed data                       |
| `test`                       | Jest unit                       |
| `lint` / `format`            | ESLint / Prettier               |

### 3.2. Frontend (`TYV-CRM_fe`)

```bash
cd TYV-CRM_fe
pnpm install

# .env.development / .env.production đã có sẵn (VITE_API_URL=/api)
# Override local (không commit): tạo .env hoặc .env.local

pnpm dev
# → http://localhost:5173
```

| Script      | Lệnh                               |
| ----------- | ---------------------------------- |
| `dev`       | `vite`                             |
| `build`     | `tsc -b && vite build`             |
| `typecheck` | `tsc --noEmit`                     |
| `lint`      | `eslint .`                         |
| `format`    | `prettier --write "**/*.{ts,tsx}"` |
| `preview`   | `vite preview`                     |

### 3.3. Tài khoản demo (sau `seed:staff`)

| Email              | Password | Role      |
| ------------------ | -------- | --------- |
| `admin@tyv.vn`     | `123456` | ADMIN     |
| `doctor@tyv.vn`    | `123456` | DOCTOR    |
| `assistant@tyv.vn` | `123456` | ASSISTANT |
| `staff@tyv.vn`     | `123456` | STAFF     |

---

## 4. Biến môi trường

### Backend

| Key                         | Bắt buộc     | Mô tả                                                             |
| --------------------------- | ------------ | ----------------------------------------------------------------- |
| `DATABASE_URL`              | Có           | Prisma connection (pooler OK)                                     |
| `DIRECT_URL`                | Có           | Direct URL cho migrate / transaction                              |
| `JWT_SECRET`                | Có (prod)    | Fallback code: `dev-secret-change-me`                             |
| `JWT_EXPIRES_IN`            | Không        | Mặc định `7d`                                                     |
| `PORT`                      | Không        | Mặc định `3003` (Docker `8080`)                                   |
| `NODE_ENV`                  | Không        | Ảnh hưởng cookie `secure` / `sameSite`                            |
| `CORS_ORIGIN`               | Prod         | Comma-separated; dev mặc định `localhost:5173` + `127.0.0.1:5173` |
| `SUPABASE_URL`              | Ảnh lâm sàng | Storage                                                           |
| `SUPABASE_SERVICE_ROLE_KEY` | Ảnh lâm sàng | Service role                                                      |
| `SUPABASE_CLINICAL_BUCKET`  | Không        | Mặc định `clinical-images`                                        |

`ConfigModule` load `.env` từ root project BE.

### Frontend

| File                 | Commit? | Mô tả                                              |
| -------------------- | ------- | -------------------------------------------------- |
| `.env.development`   | Có      | `pnpm dev` — config public                         |
| `.env.production`    | Có      | `pnpm build` / Vercel — config public              |
| `.env` / `.env.local`| Không   | Override local hoặc secret (gitignore)             |

| Key            | Mô tả                                                         |
| -------------- | ------------------------------------------------------------- |
| `VITE_API_URL` | Base URL axios (`/api` — same-origin qua Vite/Vercel proxy)   |

Chỉ biến `VITE_*` được inject vào client. Không đặt secret trong `VITE_*`.

---

## 5. Auth & session (cookie JWT)

### 5.1. Cơ chế hiện tại (nguồn sự thật = code)

|                | Chi tiết                                                              |
| -------------- | --------------------------------------------------------------------- |
| Cookie name    | `access_token` (`AUTH_COOKIE_NAME`)                                   |
| Cookie flags   | `httpOnly: true`; prod: `secure + sameSite=none`; dev: `sameSite=lax` |
| Max age        | 7 ngày                                                                |
| Login body     | `{ user }` — **không** trả token JSON                                 |
| Token location | **Chỉ cookie** — `JwtAuthGuard` đọc `request.cookies.access_token`    |
| FE axios       | `withCredentials: true` — **không** gắn `Authorization` header        |
| Persist FE     | Zustand `tyv-auth` chỉ lưu `{ user }`, không lưu token                |

**File BE**

- `src/auth/auth-cookie.ts` — cookie options
- `src/auth/auth.controller.ts` — `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `src/auth/jwt-auth.guard.ts` — verify JWT từ cookie
- `src/auth/roles.guard.ts` + `@Roles()` / `@Public()` / `@CurrentUser()`

**File FE**

- `src/services/httpService.ts` — axios instance + 401 → `resetSession()`
- `src/services/authService.ts` — `login`, `logout`, `fetchMe`
- `src/stores/auth-store.ts` — `useAuthStore`
- `src/lib/reset-session.ts` — clear query + auth + clinic + POST logout
- `src/components/auth/ProtectedRoute.tsx` — `meQueryOptions` trước khi render layout
- `src/queries/auth-query.ts` — `authKeys`, `meQueryOptions` (`staleTime` 5 phút)

### 5.2. Luồng login

```
LoginPage
  → POST /auth/login { email, password }  (credentials include)
  → BE set cookie access_token, return { user }
  → setAuth(user) + setQueryData(authKeys.me(), user)
  → syncClinicFromUser(user)
  → navigate getHomePath(user): không có patients:read → /dashboard, còn lại → /medical-record
```

### 5.3. Luồng bảo vệ route & 401

```
ProtectedRoute: GET /auth/me
  success → setUser + syncClinic → MainLayout
  fail    → Navigate /login

Axios 401 → resetSession() → window.location /login
Sidebar logout → await resetSession() → navigate /login
```

### 5.4. JWT payload

Signed: `{ sub, email, role, fullName }`.

`AuthUser` trả về client:

```ts
{
  id, email, fullName, role,
  clinicIds: string[],
  allClinics: boolean  // true nếu ADMIN
}
```

---

## 6. Backend — NestJS

### 6.1. Entry & global setup (`src/main.ts`)

- `helmet` (CORP `cross-origin`, CSP off)
- `compression`, `cookie-parser`
- Static `/uploads/`
- `ValidationPipe`: `whitelist`, `transform`, `forbidNonWhitelisted: false`, implicit conversion
- `AllExceptionsFilter` → `{ statusCode, message, error }`
- CORS `credentials: true`
- Listen `PORT || 3003`

### 6.2. AppModule — modules

Đăng ký trong `src/app.module.ts`:

`ConfigModule`, `ScheduleModule`, `ThrottlerModule`, `CacheModule`, `PrismaModule`, `SupabaseModule`, `AuthModule`, `PatientModule`, `MedicalVisitModule`, `MedicalCaseModule`, `PatientFollowUpModule`, `ServiceCatalogModule`, `ReferrerModule`, `AppointmentModule`, `StaffModule`, `MedicineModule`, `PatientServiceModule`, `PatientPaymentModule`, `PatientTreatmentModule`, `StaffShiftModule`, `PrescriptionFormulaTemplateModule`, `BankAccountModule`, `ClinicModule`, `ConsumableModule`

**Global guards:** `JwtAuthGuard`, `RolesGuard` (`APP_GUARD`).

> `ThrottlerModule` được import nhưng **chưa** gắn `ThrottlerGuard` global.

### 6.3. Cấu trúc module domain

```
src/<domain>/
  <domain>.module.ts
  <domain>.controller.ts
  <domain>.service.ts
  dto/                 # create / update / query
  mappers/             # pure map Prisma → response
  <domain>.rules.ts    # optional — pure business rules (+ *.spec.ts)
```

**Quy tắc**

- Controller mỏng — không business logic
- Service chứa logic; inject `PrismaService` (`PrismaModule` `@Global()`)
- Multi-step write: `prisma.$transaction`
- Không trả `passwordHash`
- UUID path: `@Param('id', ParseUUIDPipe)`
- Exception: `NotFoundException`, `BadRequestException`, `ForbiddenException`, …

### 6.4. Controllers & routes (tóm tắt)

Không có global prefix.

| Base                                          | Ghi chú chính                                                        |
| --------------------------------------------- | -------------------------------------------------------------------- |
| `GET /`                                       | Public hello                                                         |
| `/auth`                                       | login, logout (public), me                                           |
| `/patients`                                   | CRUD + `GET :id/medical-record`                                      |
| `/patients/:patientId/medical-case`           | GET, PUT                                                             |
| `/patients/:patientId/visits`                 | CRUD + clinical images                                               |
| `/patients/:patientId/services`               | CRUD / cancel                                                        |
| `/patients/:patientId/payments`               | list, create, refunds                                                |
| `/patients/:patientId/.../treatment-sessions` | sessions + images                                                    |
| `/follow-ups`                                 | upcoming, pending-assessment, schedule/assessment/reschedule         |
| `/appointments`                               | CRUD + check-in                                                      |
| `/referrers`                                  | CRUD                                                                 |
| `/catalog-services`, `/service-groups`        | danh mục dịch vụ                                                     |
| `/medicines`                                  | CRUD                                                                 |
| `/prescription-formula-templates`             | CRUD                                                                 |
| `/staff`                                      | class `@Roles(ADMIN)`; `GET options` mở rộng role                    |
| `/staff-shifts`                               | `@Roles(ADMIN)`                                                      |
| `/clinics`                                    | ADMIN; `GET options` mọi staff                                       |
| `/bank-accounts`                              | tương tự clinics                                                     |
| `/consumables`                                | list/usage/options; create/update/adjust ADMIN; stock-in ADMIN+STAFF |
| `/dashboard`                                  | `GET me`: dashboard cá nhân, ô theo vai trò (mục 17)                 |

### 6.5. Response & pagination

- Success: trả data trực tiếp (không wrapper global)
- List phân trang: `{ data, meta }` qua `buildPaginatedMeta` / `paginateArray`
- Query: `PaginationQueryDto` — `page`/`limit`, default 1/20, max 100 (`src/common/dto/pagination-query.dto.ts`)

### 6.6. Storage

- Local static: `uploads/`
- Clinical images: `SupabaseStorageService` (`src/supabase/`)

---

## 7. Frontend — React

### 7.1. Stack

| Layer        | Lib                                                  |
| ------------ | ---------------------------------------------------- |
| Bundler      | Vite 8                                               |
| UI           | React 19, Tailwind 4, shadcn/ui (radix-nova), lucide |
| Router       | react-router-dom 6 (`createBrowserRouter`)           |
| Server state | TanStack Query 5                                     |
| Client state | Zustand 5                                            |
| Forms        | react-hook-form + Zod 4 + `@hookform/resolvers`      |
| Table        | TanStack Table 8                                     |
| HTTP         | axios                                                |
| Toast        | sonner                                               |

Path alias: `@/*` → `src/*` (`tsconfig` + `vite.config`).

### 7.2. Cây thư mục

```
src/
  main.tsx, App.tsx, index.css
  router/routes.tsx
  app/<feature>/          # feature modules
  components/
    ui/                   # shadcn
    FieldCustom/          # FormInput, FormSelect, FormDate, ...
    UiCustom/             # PageHeader, FormDialog, DialogConfirm, ...
    layouts/              # MainLayout, Sidebar
    data-table/
    auth/ProtectedRoute.tsx
    pages/ComingSoonPage.tsx
  constants/              # apiPaths, urlPaths, common
  services/               # httpService, auth, clinic, staff, bank
  stores/                 # auth-store, clinic-store
  queries/                # auth-query, clinic-query (cross-feature)
  lib/                    # query-client, reset-session, utils, sync-clinic
  interfaces/, hooks/, utils/, types/
```

### 7.3. Feature module pattern

Ví dụ `appointments/`:

```
src/app/appointments/
  components/     AppointmentsPage, AppointmentDialog, WeeklyCalendar…
  constants/
  hooks/          use-appointment-mutations.ts
  queries/        appointment-query.ts   # *Keys + *QueryOptions
  schemas/        appointment-form.ts    # Zod
  services/       appointmentService.ts  # axios calls — không React
  utils/
```

Feature lớn hơn (`medical-records/`): thêm `mappers/`, `context/`, `interfaces/`, nhiều query/mutation files.

**Quy tắc**

- Route path chỉ lấy từ `urlPaths` — không hardcode string
- API path chỉ lấy từ `API_PATHS`
- Server data → TanStack Query; client UI state → Zustand
- Không gọi axios trong component — chỉ trong `services/`
- Mutation hook: invalidate keys + `toast.success` / `toast.error`

### 7.4. Routing

File: `src/router/routes.tsx`.

```
/login                     LoginPage (public)
ProtectedRoute → MainLayout
  /                        → HomeRedirect: không có patients:read → /dashboard, còn lại → /medical-record
  /medical-record          danh sách
  /medical-record/create   tạo hồ sơ
  /medical-record/:id      hồ sơ bệnh án
  /appointments
  /staff-schedules
  /standard-medical-records
  /treatment-services
  /consumables
  /herbs-products
  /prescription-formulas
  /settings                (UI gate ADMIN trong page/Sidebar)
  /dashboard               DashboardPage
  /revenue-kpi, /commission-payroll  → ComingSoonPage
  /patients                alias MedicalRecords
  /referrers               stub
```

### 7.5. TanStack Query

Client: `src/lib/query-client.ts`

- Default: `staleTime: 0`, `gcTime: 5min`, `refetchOnWindowFocus: false`, `retry: 1`
- Mutations: `retry: 0`

Pattern:

```ts
export const appointmentKeys = {
  all: ["appointments"] as const,
  week: (branch, from, to) =>
    [...appointmentKeys.all, "week", branch, from, to] as const,
}

export function weekAppointmentsQueryOptions(params) {
  return queryOptions({
    queryKey: appointmentKeys.week(...),
    queryFn: () => fetchAppointments(params),
    staleTime: 30_000,
  })
}
```

Cross-feature invalidation ví dụ: check-in appointment → invalidate `appointmentKeys` + `medicalRecordKeys.detail(patientId)`.

### 7.6. Zustand

| Store            | Persist             | Mục đích              |
| ---------------- | ------------------- | --------------------- |
| `useAuthStore`   | `tyv-auth` (`user`) | Session user          |
| `useClinicStore` | Không               | `activeClinicId`      |
| `useStore`       | —                   | Demo counter (legacy) |

Clinic helpers:

- `useActiveClinic()` — options + validate active id + `canSwitchBranch`
- `syncClinicFromUser(user)` — non-admin → `clinicIds[0]`
- `getUserClinicIds` / `userHasAllClinics` — `src/lib/auth-user-clinics.ts`

### 7.7. Forms

1. Schema Zod trong `schemas/`
2. Export: `*FormSchema`, `*FormInput` (`z.input`), `*FormValues` (`z.output`), `*FormDefaultValues`
3. `useForm({ resolver: zodResolver(...), defaultValues })`
4. Field wrappers: `FormInput`, `FormSelect`, `FormDate`, `FormDatetime`, `FormPatientSearch`, …
5. Dialog: `FormDialog` / pattern `open` + `onOpenChange`
6. `z.coerce.number()` cho input số; disable submit khi `isSubmitting`

### 7.8. Shared UI đáng nhớ

| Component                      | Dùng cho                |
| ------------------------------ | ----------------------- |
| `DataTable` + pagination       | Danh sách phân trang    |
| `FormDialog` / `DialogConfirm` | Form / xác nhận xoá     |
| `PageHeader`                   | Tiêu đề trang           |
| `AppointmentStatusBadge`       | Badge trạng thái lịch   |
| `ComingSoonPage`               | KPI / lương             |

---

## 8. API map FE ↔ BE

Nguồn FE: `src/constants/apiPaths.ts`. Base URL: `VITE_API_URL`.

| FE key                           | HTTP path                                     |
| -------------------------------- | --------------------------------------------- |
| `AUTH.LOGIN/LOGOUT/ME`           | `/auth/login`, `/auth/logout`, `/auth/me`     |
| `patients.*`                     | `/patients`, `/patients/:id`                  |
| medical record (service riêng)   | `/patients/:id/medical-record`                |
| visits                           | `/patients/:id/visits`…                       |
| medical case                     | `/patients/:id/medical-case`                  |
| `patientServices.*`              | `/patients/:id/services`…                     |
| `patientPayments.*`              | `/patients/:id/payments`, `.../refunds`       |
| `patientTreatment.*`             | `.../treatment-sessions`, images              |
| `followUps.*`                    | `/follow-ups/...`                             |
| `appointments.*`                 | `/appointments`, `.../check-in`               |
| `serviceCatalog.groups/services` | `/service-groups`, `/catalog-services`        |
| `medicines.*`                    | `/medicines`                                  |
| `prescriptionFormulaTemplates.*` | `/prescription-formula-templates`             |
| `staffShifts.*`                  | `/staff-shifts`                               |
| `consumables.*`                  | `/consumables`, usage, stock-in, stock-adjust |
| `clinics.*`                      | `/clinics`, `/clinics/options`                |
| `dashboard.me`                   | `/dashboard/me`                               |

Staff / bank accounts gọi qua `src/services/` (settings) — paths `/staff`, `/bank-accounts`.

Khi thêm endpoint: cập nhật **cùng lúc** controller BE + `API_PATHS` + service FE.

---

## 9. Database (Prisma)

### 9.1. Schema

File: `TYV-CRM_be/prisma/schema.prisma`

- PostgreSQL, UUID `@default(uuid())`
- Snake_case DB qua `@map` / `@@map`
- Enums trong schema → import `@prisma/client`

### 9.2. Model chính

```
Staff ──< StaffClinic >── Clinic
Staff ── StaffShift
Patient (clinicId, referrer?, assignedDoctors/Assistants M2M)
  ├── MedicalCase (1:1)
  ├── MedicalVisit → VisitHerb, VisitClinicalImage
  ├── PatientFollowUp
  ├── Appointment
  └── PatientServiceRecord
        ├── PatientTreatmentSession → images, TreatmentSessionConsumable
        └── (payments link qua PatientPayment / lines)

Referrer, BankAccount
ServiceGroup → CatalogService
Medicine
PrescriptionFormulaTemplate → PrescriptionFormulaHerb
Consumable
```

**Enum role:** `StaffRole` = `ADMIN | DOCTOR | ASSISTANT | STAFF`

### 9.3. Migrate — bắt buộc

```bash
npx prisma migrate dev --name <ten_mo_ta>
```

- **Không** dùng `prisma db push` trên DB dùng chung (Supabase) — gây drift, đồng đội `migrate` lỗi.
- Commit kèm thư mục `prisma/migrations/`.

---

## 10. Phân quyền & scope cơ sở

### 10.1. Layers

1. **JWT global** — mọi route trừ `@Public()`
2. **`@Roles(StaffRole.…)`** — chỉ khi decorator có mặt; không có decorator = mọi role đã login
3. **ADMIN-only controllers:** staff (trừ options), clinics, bank-accounts, staff-shifts
4. **Resource helpers** (`src/auth/clinic-access.ts`, patient access):
   - ADMIN → full clinics (`allClinics` / unrestricted)
   - Khác → `StaffClinic` + (với patient) assignment bác sĩ/trợ lý

### 10.2. FE enforcement

- Menu **Cài đặt** + page Settings: chỉ `user.role === "ADMIN"`
- Non-admin vào `/settings` → redirect danh sách khách hàng
- Đổi cơ sở: Sidebar khi `canSwitchBranch` (ADMIN hoặc >1 clinic)
- Hầu hết trang vận hành **không** gate theo role trên FE — dựa BE

### 10.3. Clinic filter trên FE

Hầu hết list query nhận `clinicId` từ `useActiveClinic()` / `useClinicStore`. Đổi cơ sở → query key đổi → refetch.

---

## 11. Quy ước code

### Backend (`.cursor/rules/backend.mdc`)

- TS only, no `any`; kebab-case files; Prisma enums / `as const`
- Thin controller / fat service / pure mapper
- DTO class-validator; user-facing errors tiếng Việt OK
- Migrate only — never `db push` shared DB

### Frontend (`.cursor/rules/frontend.mdc`)

- Named exports; PascalCase components; kebab-case utils
- Feature layout dưới `src/app/<feature>/`
- `urlPaths` + `API_PATHS`; Query key factories; Zod+RHF FieldCustom
- English code/comments; Vietnamese labels/toasts

### Chung (ponytail)

- Ít file / ít abstraction nhất đủ dùng
- Fix gốc dùng chung, không patch từng caller
- Không thêm dependency nếu stdlib / lib sẵn có đủ

---

## 12. Thêm tính năng mới (checklist)

### Backend

1. Schema Prisma (nếu cần) → `migrate dev --name ...` → commit migrations
2. Module: `dto/` → `service` → `controller` → đăng ký `*.module.ts` trong `AppModule`
3. `@Roles` / clinic-patient assert khi cần
4. Mapper nếu response phức tạp
5. Unit test rules/service nếu logic không tầm thường
6. Message lỗi tiếng Việt rõ cho FE toast

### Frontend

1. Thêm path vào `apiPaths.ts` (+ `urlPaths` nếu trang mới)
2. `services/` gọi API
3. `queries/` — keys + `queryOptions`
4. `hooks/use-*-mutations.ts` — invalidate + toast
5. `schemas/` Zod nếu có form
6. `components/` page + dialog
7. Đăng ký route trong `routes.tsx`
8. Thêm item Sidebar nếu cần (gate ADMIN nếu quản trị)
9. `pnpm typecheck` + `pnpm lint`

### End-to-end sanity

- Login cookie (Network tab: `Set-Cookie`, request có `Cookie`)
- Đổi cơ sở → data đổi đúng
- Role non-admin không vào Settings
- 401 → về login sạch (không stale query)

---

## 13. Testing

### Backend

- Jest: `*.spec.ts` — hiện có:
  - `src/appointment/appointment-overlap.rules.spec.ts`
  - `src/staff-shift/staff-shift.rules.spec.ts`
- Helpers: `test/helpers/` (một phần legacy naming)
- `test:e2e` trỏ `test/jest-e2e.json` — **file hiện không có**; e2e chưa setup đầy đủ
- Rule yêu cầu unit mỗi public service method + e2e mỗi endpoint — coverage thực tế còn mỏng

```bash
pnpm test
pnpm test:watch
pnpm test:cov
```

### Frontend

- **Chưa có** Vitest/Jest/Playwright trong `package.json`
- Rely `typecheck` + `lint` + manual QA

---

## 14. Deploy

### Backend

- `Dockerfile`: multi-stage Node 20 Alpine → `PORT=8080`, `node dist/main.js` (Cloud Run–style)
- Prod cookie: `secure` + `sameSite=none` → FE/BE HTTPS khác origin OK nếu CORS đúng
- Set `CORS_ORIGIN` = origin FE thật
- `.dockerignore` loại `.env`, test, scripts, md…

### Frontend

- Build: `pnpm build` → static assets
- Runtime cần `VITE_API_URL` trỏ API prod **lúc build** (Vite bake-in)
- Host static (Cloud Run / CDN / tương đương) cùng origin policy với cookie CORS

### DB

- Supabase Postgres + Storage bucket ảnh lâm sàng
- Migrate chạy trong CI/CD hoặc bước deploy — không `db push`

---

## 15. Debug thường gặp

| Triệu chứng                    | Nguyên nhân / cách xử lý                                               |
| ------------------------------ | ---------------------------------------------------------------------- |
| Login OK nhưng request sau 401 | Thiếu `withCredentials` / CORS không `credentials` / `CORS_ORIGIN` sai |
| Cookie không set cross-origin  | Prod thiếu `secure+sameSite=none` hoặc FE không HTTPS                  |
| List trống sau đổi cơ sở       | `activeClinicId` không khớp data; check `useActiveClinic`              |
| CORS blocked                   | Thêm origin FE vào `CORS_ORIGIN`                                       |
| Prisma migrate conflict        | Đồng đội dùng `db push` → reset theo migrations, tránh push            |
| Ảnh lâm sàng fail              | Thiếu `SUPABASE_*` env                                                 |
| Settings 404/redirect          | User không phải ADMIN                                                  |
| Types lệch sau pull schema     | `pnpm prisma generate` ở BE; FE type từ mapper/interface               |

**DevTools checklist**

1. Application → Cookies → `access_token` (HttpOnly)
2. Network → request có `Cookie: access_token=...`
3. Response login: body chỉ `{ user }`, header `Set-Cookie`

---

## 16. Drift cần biết

Một số chỗ **rule / README cũ** không khớp code hiện tại — ưu tiên code:

| Nguồn cũ nói                     | Code thực tế                                |
| -------------------------------- | ------------------------------------------- |
| Bearer `Authorization`           | Cookie `access_token` only                  |
| Login `{ accessToken, user }`    | Cookie + `{ user }`                         |
| JWT có `clinicBranch`            | `{ sub, email, role, fullName }`            |
| bcrypt cost ≥ 12                 | `hash(..., 10)` trong staff service         |
| ThrottlerGuard global            | Module có, guard chưa gắn                   |
| FE rule nhắc `getAuthToken`      | Không còn token trong store                 |
| Package name “talent management” | Legacy naming trong `package.json` / README |

Khi sửa auth docs hoặc rule Cursor, cập nhật theo cookie flow.

---

## 17. Dashboard (ô theo vai trò)

Dashboard của mỗi người ghép từ các **ô** (widget) theo vai trò. Thiết kế nằm ở thư mục gốc `TYV/` (ngoài repo FE và BE):

- `docs/superpowers/specs/2026-12-11-dashboard-ca-nhan-theo-vai-tro-design.md` (đợt 1: ô theo vai trò).
- `docs/superpowers/specs/2026-12-12-dashboard-giau-du-lieu-design.md` (đợt 2: dữ liệu từ server, danh sách khung cố định, chọn ô cho mọi loại vai trò).
- `docs/superpowers/plans/2026-12-11-dashboard-ca-nhan-theo-vai-tro-kiem-tay.md`: checklist kiểm tay và bảng số liệu mong đợi.

### 17.1. Luồng dữ liệu

- `GET /dashboard/me?clinicId=<uuid>&period=today|week|month` (`period` mặc định `today`) trả `{ widgets, data }`:
  - `widgets`: mọi ô hiện ra cho người đăng nhập, theo thứ tự danh mục.
  - `data`: chỉ có các ô `source: "server"`, khoá là key của ô.
- Ô `source: "client"` không có trong `data`. FE tự gọi API lịch hẹn, phòng, khách trong `hooks/use-clinic-dashboard-data.ts` (query nào không có ô dùng đến thì tắt).
- `DashboardController` cố ý không gắn `@RequirePermissions`: quyền được kiểm theo từng ô trong service. Người dùng vẫn phải có quyền vào cơ sở (`assertClinicAccess`).

### 17.2. Danh mục ô

Có 9 ô, khai báo ở **hai** file phải luôn khớp nhau (key, thứ tự, `source`, `defaultFor`, `permissions`):

- BE: `src/dashboard/dashboard-widgets.ts`.
- FE: `src/constants/dashboard-widgets.ts` (thêm `label` và `hint` cho form vai trò).

Thứ tự trong `DASHBOARD_WIDGET_KEYS` là thứ tự hiển thị.

| Key                    | Nguồn  | Mặc định cho               | Quyền cần có        |
| ---------------------- | ------ | -------------------------- | ------------------- |
| `clinic-today-summary` | client | ADMIN, MANAGER, STAFF      | `appointments:read` |
| `clinic-week-chart`    | client | ADMIN, MANAGER, STAFF      | `appointments:read` |
| `clinic-today-flow`    | client | ADMIN, MANAGER, STAFF      | `appointments:read` |
| `clinic-upcoming`      | client | ADMIN, MANAGER, STAFF      | `appointments:read` |
| `clinic-pharmacy`      | server | ADMIN, MANAGER, PHARMACIST | `pharmacy:read`     |
| `advisor-my-patients`  | server | ADVISOR                    | `patients:read`     |
| `doctor-appointments`  | server | DOCTOR                     | `appointments:read` |
| `doctor-prescriptions` | server | DOCTOR                     | `patients:read`     |
| `assistant-check-ins`  | server | ASSISTANT                  | `patients:read`     |

### 17.3. Ô nào hiện cho ai

Quy tắc ở BE, hàm `resolveVisibleDashboardWidgets(type, stored, permissions)` (spec đợt 2, mục 4.8):

- **Mọi loại vai trò** được lưu bất kỳ key nào trong danh mục (không còn `roleTypes`). Ví dụ vai trò loại Bác sĩ có thể tick thêm `clinic-upcoming` hay `advisor-my-patients`.
- `defaultFor` là bộ ô tick sẵn của từng loại. Vai trò chưa chọn ô nào (`Role.dashboardWidgets` rỗng) thì dùng đúng bộ mặc định của loại.
- Quyền vẫn ẩn ô: thiếu quyền của ô nào thì chỉ mất ô đó, ô khác vẫn hiện. ADMIN luôn đủ quyền.
- Ô "của tôi" (`advisor-my-patients`, `doctor-*`, `assistant-check-ins`) luôn tính theo người đang đăng nhập, kể cả khi bật cho loại vai trò khác.
- Key lạ bị bỏ khi tính. Lưu vai trò có key lạ thì BE trả 400 "Ô dashboard không có trong danh mục" (`getDashboardWidgetsError` trong `src/role/role.rules.ts`).
- Màn Cài đặt › Vai trò, mục "Dashboard hiển thị" (`src/app/settings/components/DashboardWidgetsField.tsx`) liệt kê đủ 9 ô, chia hai nhóm "Ô mặc định của loại …" và "Ô khác", ghi chú `hint` cho ô "của tôi", làm mờ ô thiếu quyền kèm dòng "Cần quyền …". Form đọc thẳng danh mục nên thêm ô mới không phải sửa form.

### 17.4. Backend

```
src/dashboard/
  dashboard-widgets.ts        # danh mục + resolveVisibleDashboardWidgets
  dashboard.controller.ts     # GET /dashboard/me
  dashboard.service.ts        # getMine + SERVER_WIDGET_RESOLVERS
  dto/dashboard-query.dto.ts  # clinicId, period
  utils/                      # period-range, follow-up-due, today-stage
  widgets/
    widget-context.ts         # DashboardWidgetContext (prisma, me, clinicId, period, from, to, now)
    <ten-o>.widget.ts         # mỗi ô server một file: resolveXxx(ctx)
```

- `me` luôn lấy từ JWT, không nhận từ query.
- Thời điểm trả ISO 8601 (`toISOString()`); ngày không giờ là `yyyy-MM-dd` theo lịch Việt Nam (`Asia/Ho_Chi_Minh`); lịch sát nửa đêm phải rơi đúng ngày VN.
- Danh sách có giới hạn trả `{ total, items }`: `total` là số đầy đủ, `items` đã cắt.
- Dùng lại hàm sẵn có (`getAppointmentStage`, `getSessionTotal`, `PHARMACY_ORDER_STATUS_LABEL`…), không tự đặt quy tắc nghiệp vụ mới.

### 17.5. Frontend: `WIDGET_VIEWS`

`src/app/dashboard/widgets/registry.ts` export `WIDGET_VIEWS: Record<DashboardWidgetKey, WidgetView>`: mỗi key của danh mục có đúng một view (thiếu key thì `tsc` báo lỗi). `WidgetView` (`widgets/types.ts`):

| Trường     | Việc                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| `size`     | `"full"`, `"wide"`, `"narrow"`, hoặc hàm của `WidgetInput` khi ô có hai dạng (như `clinic-pharmacy`) |
| `periodic` | Có thì header hiện chọn kỳ (Hôm nay, Tuần này, Tháng này)                                            |
| `tiles`    | Hàm trả các `KpiTileProps` cho hàng ô số                                                             |
| `headline` | Hàm trả câu chào `h1`; trang lấy câu đầu tiên khác `null` theo thứ tự danh mục                       |
| `Body`     | Component nhận `{ input }`, vẽ thân ô                                                                |

`WidgetInput` = `{ me, clinic, period, widgets }`: `me` là response `/dashboard/me`, `clinic` là dữ liệu của hook ô cơ sở.

`components/DashboardPage.tsx` lấy các ô hiện ra (key có trong `widgets` và có view), gom `tiles` vào hàng ô số, chọn câu chào, rồi xếp các thân vào lưới. Mỗi hàm của view được bọc `guard`, mỗi thân bọc `WidgetErrorBoundary`, nên một ô lỗi chỉ mất phần của nó, không làm vỡ cả trang. Kiểu dữ liệu của response ở `types/dashboard.ts` (mirror BE, có `DashboardWidgetDataMap`).

**Lưới 6 cột của các thân** (`components/body-spans.ts`, `bodySpans(sizes)`):

- Từ `xl` (1280px) lưới có 6 cột: `full` chiếm 6, `wide` chiếm 4, `narrow` chiếm 2 (tỉ lệ 2:1). Hẹp hơn thì mỗi thân một hàng.
- Thân lẻ không có bạn cùng hàng thì giãn kín hàng: một `wide` hoặc một `narrow` đứng một mình chiếm cả 6 cột, hai `narrow` chia đôi (3 + 3). Nhờ vậy vai trò chỉ tick vài ô vẫn không bị hở nửa hàng.
- Các thân cùng hàng cao bằng nhau (`items-stretch`, mỗi thân `h-full`).

### 17.6. Thêm một ô mới

1. **Danh mục (cả hai file)**: thêm key vào `DASHBOARD_WIDGET_KEYS` và `DASHBOARD_WIDGETS` ở BE và FE, cùng `defaultFor`, `permissions`, `source`; FE thêm `label` (và `hint` nếu là ô "của tôi"). Đặt key đúng chỗ muốn hiển thị, hai bên cùng thứ tự.
2. **Resolver BE** (chỉ ô `server`): tạo `src/dashboard/widgets/<ten-o>.widget.ts` export `resolveXxx(ctx: DashboardWidgetContext)`, rồi đăng ký trong `SERVER_WIDGET_RESOLVERS` của `dashboard.service.ts`. Ô `client` không cần resolver.
3. **Kiểu FE**: thêm interface vào `types/dashboard.ts` (ghi chú mirror BE) và thêm key vào `DashboardWidgetDataMap`.
4. **View FE**: tạo `src/app/dashboard/widgets/<nhom>/<ten-o>.ts` export một `WidgetView`, rồi thêm vào `WIDGET_VIEWS` trong `registry.ts`. Thân ô dùng các thành phần ở 17.7 và 17.8.
5. **Kiểm** (không viết file `*.spec.ts`):
   - BE: `npx tsc --noEmit`, `npm run lint`, `npx jest`.
   - FE: `npm run build`, `npm run lint` (không vượt mức nền: 15 vấn đề, 10 lỗi và 5 cảnh báo).
   - Script smoke tạm đặt ngoài repo: đăng nhập từng loại vai trò, gọi `/dashboard/me` đủ 3 kỳ; kiểm không có 5xx, mọi ô `server` trong `widgets` có mặt trong `data`, không ô `client` nào nằm trong `data`, key nằm trong danh mục, độ dài các mảng theo ngày đúng.
   - Thêm vài dòng vào checklist kiểm tay (file nêu ở đầu mục này).

### 17.7. Thành phần dùng chung (`src/app/dashboard/components/ui/`)

| Thành phần                        | Việc                                                                                                              |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `DashboardHeader`                 | Dòng "Dashboard · {vai trò}", câu chào, ngày và cơ sở; chọn kỳ khi có ô theo kỳ                                   |
| `KpiTile`                         | Ô số: nhãn, icon, số lớn, nhãn so sánh kỳ (`delta`), dòng phụ (`sub`)                                             |
| `SectionCard`                     | Thẻ có tiêu đề (hoặc hàng tab ở `header`), khu thao tác bên phải; là cột dọc nên phần thân `flex-1` giãn theo thẻ |
| `CardTabsList`, `CardTabsTrigger` | Hàng tab trong thẻ, mỗi tab cao 36px, tự xuống dòng khi hẹp                                                       |
| `DayBarChart`                     | Biểu đồ cột theo ngày (Recharts qua `ChartContainer`); `fill` cho biểu đồ co theo chiều cao thẻ; `labelFormat="weekday"` nhãn hai dòng "T2" / "14/12", luôn đủ 7 nhãn trong thẻ hẹp |
| `HBarList`                        | Thanh ngang bằng `div`; `dense` mỗi mục một dòng 28px, `spread` giãn đều theo thẻ                                 |
| `StatusBadge`                     | Nhãn trạng thái, luôn có chữ; màu theo `tone` (`constants/status-colors.ts`)                                      |
| Bộ khung cố định (xem 17.8)       | `usePagedRows`, `ListFooter`, `FixedList`, `CardRow`, `list-layout.ts`                                            |
| `CompactDataTable` (xem 17.8)     | Bảng chung của mọi bảng dashboard, ở `src/components/data-table/` (không nằm trong `dashboard/components/ui/`)    |

### 17.8. Danh sách khung cố định (spec đợt 2, mục 5.8)

Mọi danh sách trong thẻ dashboard theo cùng một quy tắc. Chi tiết và lý do ở spec đợt 2, mục 5.8; tóm tắt:

- **Số dòng cố định** mỗi danh sách (bảng dưới). Mỗi dòng cao cố định; tên, mã, dịch vụ dài thì cắt một dòng bằng "…" (`truncate`) và có `title` chứa chữ đầy đủ.
- **Khung không co**: thân danh sách luôn cao bằng (số dòng × chiều cao dòng), dù trang cuối ít dòng hay danh sách rỗng. Câu rỗng nằm giữa khung đó. Trang 1 và trang cuối cao bằng nhau.
- **Thanh đáy** luôn có, cao 48px: bên trái "{từ}–{đến} / {n}" (thêm " · đã tải a/b" khi BE đã cắt danh sách); bên phải:
  - **"Xem tất cả →"** khi danh sách có trang riêng: Lịch hẹn (`urlPaths.appointments`) hoặc Phiếu đóng gói thuốc (`urlPaths.pharmacyOrders`). Trang Khách hàng không dùng làm đích vì nó liệt kê mọi khách của cơ sở, không phải "khách của tôi".
  - **‹ trang/số trang ›** (nút 36px, khoá ở hai đầu) khi không có trang riêng.
- Đổi tab hoặc gõ ô tìm thì về trang 1.
- **Hai thẻ cạnh nhau cao bằng nhau**, rộng 2:1 (biểu đồ hàng gọn của bác sĩ là 2:1:1); từ `xl` nằm cạnh nhau, hẹp hơn thì xếp chồng.
- **Cột co dãn**: bảng `table-fixed`; bề rộng từng cột là `meta.width` của cột (px hoặc %). Cột tên khách không đặt độ rộng nên lấy phần dư; cột ngắn (giờ, SĐT, nhãn, nút) đặt px vừa nội dung; cột chữ phụ đặt % nhỏ. Bảng chỉ có vài cột ngắn thì đặt % cho mọi cột để chỗ dư ở màn rộng chia đều cho các cột, không dồn thành một khoảng trống lớn sau cột tên. Ví dụ vừa thẻ 598px ở 1280px: `clinic-upcoming` (Khách 35,5%, Bác sĩ 30%, Giờ 72px, Trạng thái lấy phần còn lại). Bề rộng đổi theo cỡ màn hình thì đặt bằng class Tailwind ở `meta.headClassName` thay cho `meta.width`: "Cần gọi tái khám" của Cố vấn dùng px (SĐT 108, Tái khám 136, nút 116, Lịch hẹn 16%, Khách lấy phần dư) ở dưới `2xl` (1536px), để ở 1280 và 1440px tên khách hiện đủ, và đổi sang năm cột % (27 / 21,5 / 23,5 / 12,5 / 15,5, tính từ thẻ 769px của viewport 1536px) từ `2xl` trở lên, để màn rộng không có khoảng trống lớn sau tên khách hay trước nút. Số dòng không đổi theo cỡ màn hình. Điện thoại: bảng cuộn ngang trong thẻ.

| Màn hình | Danh sách                          | Số dòng            | Đáy                               |
| -------- | ---------------------------------- | ------------------ | --------------------------------- |
| Trợ lý   | Tab lý do hỏi thăm                 | 6                  | ‹ n/m ›                           |
| Trợ lý   | Lịch hẹn sắp tới                   | 7                  | Xem tất cả → Lịch hẹn             |
| Bác sĩ   | Tab "Lịch hôm nay"                 | 6                  | Xem tất cả → Lịch hẹn             |
| Bác sĩ   | Tab "Tái khám tới hạn"             | 6                  | ‹ n/m ›                           |
| Bác sĩ   | Mỗi bệnh nhân hẹn bao nhiêu lịch   | 7                  | ‹ n/m ›                           |
| Cố vấn   | Tab "Cần gọi tái khám"             | 6                  | ‹ n/m ›                           |
| Cố vấn   | Tab "Lịch hẹn sắp tới"             | 6                  | Xem tất cả → Lịch hẹn             |
| Cố vấn   | Gói dịch vụ đang chạy              | 6                  | ‹ n/m ›                           |
| Cố vấn   | Khách tôi đang chăm sóc (có ô tìm) | 6                  | ‹ n/m ›                           |
| Cơ sở    | `clinic-upcoming` "Khách sắp đến"  | 6                  | Xem tất cả → Lịch hẹn             |
| Cơ sở    | `clinic-pharmacy` dạng gọn         | không có danh sách | Xem tất cả → Phiếu đóng gói thuốc |
| Dược sĩ  | Phiếu cần xử lý                    | 6                  | Xem tất cả → Phiếu đóng gói thuốc |
| Dược sĩ  | Đã gửi gần đây                     | 5                  | Xem tất cả → Phiếu đóng gói thuốc |

Bảng đầy đủ (kể cả cách xếp từng hàng) ở spec đợt 2, mục 5.8. Số dòng là hằng số `*_PAGE_SIZE` trong file `*-stats.ts` hoặc `*-layout.ts` của từng nhóm ô.

**Bộ dựng khung** (`src/app/dashboard/components/ui/`):

| Thành phần       | Việc                                                                                                                                                                                                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `list-layout.ts` | Hằng số chiều cao: `LIST_ROW_HEIGHT` 56px (dòng bảng), `LIST_ITEM_HEIGHT` 52px (dòng gọn không phải bảng), `LIST_HEAD_HEIGHT` 36px (đầu bảng), `LIST_CELL_CLASS`, `TABLE_HEAD_CLASS`; `LIST_TABLE_CLASSES` gom ba class của bảng để truyền cho `CompactDataTable`; đầu file có cách chia cột                                                                                                     |
| `usePagedRows`   | Nơi duy nhất giữ trang đang xem của mọi danh sách (bảng lẫn danh sách thường). `usePagedRows(rows, pageSize, resetKeys?)` trả `{ rows, pagination, page, pageCount, total, from, to, canPrev, canNext, prev, next }`; đổi một giá trị trong `resetKeys` (tab đang mở, ô tìm) thì về trang 1; danh sách ngắn đi thì trang lùi về trang cuối và nhớ luôn trang đó; tải lại ngầm thì giữ trang; rỗng thì trang 1/1. Bảng đưa `pagination` cho `CompactDataTable`, danh sách thường vẽ `rows` |
| `ListFooter`     | Thanh đáy 48px. `paged` (kết quả của `usePagedRows`), `capped={{ loaded, total }}` khi BE cắt, `linkTo` (và `linkLabel`) khi có trang riêng, không có thì hiện nút chuyển trang; `summary` thay chữ "{từ}–{đến} / {n}" cho thẻ không có danh sách để đếm; `label` đặt tên cho nhãn đọc màn hình |
| `FixedList`      | Giữ chỗ cho thân danh sách: `rows`, `rowHeight` (mặc định 56), `headHeight`, `empty` (câu rỗng), `footer`; truyền `minWidthClass` để bảng cuộn ngang trên điện thoại. Thanh cuộn ngang kiểu cũ (Windows) chiếm thêm chiều cao nên khung đo và cộng bề dày đó vào chỗ giữ, trang cuối ít dòng vẫn cao bằng trang đầy; thanh nổi (macOS) thì không đổi |
| `CompactDataTable` | `src/components/data-table/compact-data-table.tsx`, bảng chung của mọi bảng dashboard (dựng bằng TanStack Table như `DataTable`, nhưng gọn; `DataTable` không đổi). Props: `columns` (`ColumnDef<Row>[]`), `data` (MỌI dòng, chưa cắt trang), `getRowId` (khoá dòng, không dùng chỉ số), `pagination` (`paged.pagination`; bảng cắt trang bằng `getPaginationRowModel` và không tự đổi trang), `headClassName`, `rowClassName`, `cellClassName` (dashboard truyền `LIST_TABLE_CLASSES`; bảng có dòng khác chiều cao ghi đè `rowClassName`). Bề rộng và class riêng của cột đặt ở `meta.width` (px hoặc %), `meta.headClassName` (class cho ô tiêu đề, dùng khi bề rộng đổi theo breakpoint, ví dụ `w-[116px] 2xl:w-[15.5%]`; không đặt cùng `meta.width` cho một cột vì style nội tuyến thắng class) và `meta.cellClassName`; chữ chỉ dành cho trình đọc màn hình đặt trong `header` bằng `<span className="sr-only">`. Câu rỗng và thanh chuyển trang không thuộc bảng: câu rỗng là `empty` của `FixedList`, thanh chuyển trang là `ListFooter` |
| `CardRow`        | Hàng hai hoặc ba thẻ cao bằng nhau: `ratio="2:1"` hoặc `"2:1:1"`                                                                                                                                                                                                                                |

**Thêm một bảng vào thẻ** (mọi bảng dashboard làm đúng ba bước này; không viết `<Table>` tay):

1. Cột ở file `*-table-columns.tsx` cạnh widget, như các module khác (xem `pharmacy-order-table-columns.tsx`): hằng `ColumnDef<Row>[]`, hoặc `createXxxColumns(options)` khi cột cần tuỳ chọn (ví dụ `canFulfill` của `createPharmacyQueueColumns`; nhớ `useMemo` ở nơi gọi). Tuỳ chọn đổi theo thời gian (giờ hiện tại, `useNow()`) hoặc là object mới ở mỗi lần render sẽ làm `columns` đổi tham chiếu, và khi đó mọi ô bị mount lại (mất tiêu điểm bàn phím, trạng thái đang gửi của nút); phần đổi theo thời gian phải đọc trong một component ô riêng (như `WaitingTime` của cột "Chờ"), không đưa vào tuỳ chọn. Mỗi cột là cột hiển thị (`id`, `header`, `cell`); `meta.width` là bề rộng (px hoặc %, cột lấy phần dư thì bỏ trống), `meta.cellClassName` là class thêm cho ô thân. Component nhỏ dùng trong ô để file riêng (`CheckInDetail.tsx`, `MyPatientCells.tsx`), vì file cột chỉ được export hằng (quy tắc `react-refresh`).
2. Widget chỉ còn dữ liệu, khung và thanh đáy:

```tsx
const PAGE_SIZE = 6 // hằng số trong file *-stats.ts của nhóm ô

function ExampleTable({ rows, total }: { rows: Row[]; total: number }) {
  const paged = usePagedRows(rows, PAGE_SIZE, [tab]) // [tab]: đổi thì về trang 1
  return (
    <FixedList
      rows={PAGE_SIZE}
      headHeight={LIST_HEAD_HEIGHT}
      minWidthClass="min-w-[560px]"
      empty={rows.length === 0 ? "Câu rỗng theo spec 5.6." : undefined}
      footer={
        // Có trang riêng: <ListFooter paged={paged} linkTo={urlPaths.appointments} label="tên danh sách" />
        // `label` làm nhãn đọc màn hình của nút chuyển trang, để các thanh đáy trên cùng một trang không trùng tên.
        <ListFooter
          paged={paged}
          capped={{ loaded: rows.length, total }}
          label="tên danh sách"
        />
      }
    >
      <CompactDataTable
        {...LIST_TABLE_CLASSES}
        columns={EXAMPLE_COLUMNS}
        data={rows} // MỌI dòng; TanStack cắt trang theo `pagination`
        getRowId={(row) => row.id}
        pagination={paged.pagination}
      />
    </FixedList>
  )
}
```

3. Đặt `FixedList` trong `SectionCard className="h-full"` (hoặc trong thẻ có tab, xem dưới). Danh sách không phải bảng (dòng `<li>`) vẫn dùng `usePagedRows` và `FixedList`, chỉ vẽ `paged.rows` thay cho `CompactDataTable`.

- Đặt hai thẻ cạnh nhau trong `<CardRow>`. Thẻ nằm trong `Tabs` cần `className="h-full"` trên `SectionCard` và mỗi `TabsContent` là `className="flex min-h-0 flex-1 flex-col"`, nếu không thanh đáy nổi lên giữa thẻ khi thẻ bên cạnh cao hơn.
- Danh sách chỉ có link "Xem tất cả →" vẫn dùng `usePagedRows` để lấy `PAGE_SIZE` dòng đầu (bảng thì `pagination` vẫn trang 1), chỉ là không gọi `next`, `prev`.
- Bảng thấp hơn khung (trang cuối ít dòng) thì phần dư để trống; `FixedList` đã giữ chiều cao nên không đặt chiều cao riêng cho bảng.
- Bảng phải vừa thẻ ở 1280px (thẻ 2/3 hàng rộng khoảng 598px) mà không cuộn ngang: `minWidthClass` của bảng nhỏ hơn 598px (520 đến 580px), và cột chữ phụ đặt `%` nhỏ.
- Ba chỗ chọn bố cục riêng để giữ điều kiện đó (đổi thì kiểm lại ở 1280px):
  - Cố vấn, "Khách tôi đang chăm sóc": không ẩn cột nào ở mọi bề rộng từ 1280px (không có mốc 1536 / 1800 nữa). Bảng có 4 cột, ô phụ xếp hai dòng trong dòng 56px: "Khách · gói đang chạy" (dòng một là tên, dòng hai là mã, gói đầu "{dịch vụ} {còn}/{tổng}" và "+n gói" nếu có nhiều gói), "Số điện thoại", "Khám · hẹn" (hai dòng "Khám {ngày}" hoặc "Hôm nay · {bước}", và "Hẹn {giờ dd/MM}"), "Tái khám · thuốc" (nhãn tái khám, rồi nhãn đơn thuốc gần nhất kèm ngày). Bề rộng các cột (% tổng 100) ở `widgets/advisor/my-patients-table-columns.tsx`, `MY_PATIENTS_MIN_WIDTH_CLASS` ở `my-patients-layout.ts`. Ở 1280px tên rất dài và tên gói bị cắt "…" (số buổi và "+n gói" luôn hiện, `title` liệt kê mọi gói); từ 1440px hầu hết tên không bị cắt.
  - Cố vấn, "Cần gọi tái khám": ngày hẹn tái khám và nhãn tình trạng xếp hai dòng trong cột "Tái khám"; năm cột đều đặt % (xem "Cột co dãn") để màn 1920px không còn khoảng trống lớn sau tên khách.
  - Dược sĩ, "Phiếu cần xử lý": nhãn trạng thái và nút thao tác xếp dọc trong cùng cột "Trạng thái"; dòng có nút cao 72px (`QUEUE_ROW_HEIGHT_WITH_ACTION`), người không có `pharmacy:fulfill` thì dòng 56px.

### 17.9. Phần liên hệ khách dùng chung (`widgets/shared/`)

Các danh sách khách của Trợ lý (tab lý do), Bác sĩ (lịch hôm nay, tái khám tới hạn, số lịch hẹn của từng bệnh nhân) và Cố vấn (cần gọi tái khám, lịch hẹn sắp tới, khách tôi đang chăm sóc) dùng các mảnh này để tên, số điện thoại và nút nhất quán giữa các vai trò (gói dịch vụ của Cố vấn chỉ dùng `PatientNameLink`). Các danh sách sau KHÔNG dùng chúng và hiện tên bằng chữ thường: "Phiếu cần xử lý" và "Đã gửi gần đây" của Dược sĩ, "Khách sắp đến" của cơ sở, "Lịch hẹn sắp tới" của Trợ lý.

| Thành phần        | Việc                                                                                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PatientCell`     | Ô "Khách" / "Bệnh nhân": tên (bấm mở hồ sơ) và mã bên dưới; mỗi dòng `truncate` kèm `title`; không giới hạn bề rộng riêng                            |
| `PatientNameLink` | Tên khách là link tới `urlPaths.medicalRecords(id)`; người không có `patients:read` (quyền mà trang hồ sơ và API của nó cần) thì thấy tên dạng chữ, không có link |
| `PhoneLink`       | Số điện thoại là link `tel:` (cao tối thiểu 36px); không có số thì "—"; đường dẫn do `telHref` dựng, chỉ giữ chữ số và dấu "+"                       |
| `CopyPhoneButton` | Nút "Sao chép" (cao 36px) chép số điện thoại vào clipboard rồi báo bằng toast, biểu tượng đổi thành dấu tick một lát; không có số thì không hiện nút |

Nút "Sao chép" thay cho nút "Gọi" cũ (người dùng chọn); cột số điện thoại vẫn là link `tel:`. `CopyPhoneButton` dùng `copyText` ở `src/lib/copy-text.ts`: dùng `navigator.clipboard` khi trang chạy ở ngữ cảnh an toàn (https hoặc localhost), ngược lại (ví dụ mở bằng http qua IP trong mạng LAN) thì chép bằng `<textarea>` ẩn và `document.execCommand("copy")`. Kiểm tay nút này bằng trình duyệt thật: chạy không giao diện (headless) không thử được clipboard thật.

---

## Phụ lục A — Domain folder map nhanh

| Nghiệp vụ UI    | FE `src/app/...`                 | BE `src/...`                                  |
| --------------- | -------------------------------- | --------------------------------------------- |
| Khách hàng / BA | `medical-records/`               | `patient/`, `medical-visit/`, `medical-case/` |
| Lịch hẹn        | `appointments/`                  | `appointment/`                                |
| Lịch làm việc   | `staff-schedule/`                | `staff-shift/`                                |
| Bệnh án chuẩn   | `standard-medical-record/`       | `patient-follow-up/`                          |
| Dịch vụ ĐT      | `treatment-services/`            | `service-catalog/`                            |
| Vật tư          | `consumables/`                   | `consumable/`                                 |
| Thuốc           | `medicines/`                     | `medicine/`                                   |
| Công thức       | `prescription-formulas/`         | `prescription-formula-template/`              |
| Cài đặt         | `settings/`                      | `staff/`, `clinic/`, `bank-account/`          |
| Auth            | `auth/` + `services/authService` | `auth/`                                       |
| Dashboard       | `dashboard/`                     | `dashboard/`                                  |

---

## Phụ lục B — Command cheat sheet

```bash
# FE
cd TYV-CRM_fe && pnpm dev
pnpm typecheck && pnpm lint

# BE
cd TYV-CRM_be && pnpm run start:dev
npx prisma migrate dev --name <name>
npx prisma studio
pnpm run seed:staff
pnpm test
```

---

_Tài liệu phản ánh codebase tại thời điểm viết. Khi auth/API đổi, cập nhật mục 5–8 trước._
