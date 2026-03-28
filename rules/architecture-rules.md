# Architecture Rules

## 1) Monorepo layout (bắt buộc)

- `apps/backend`: API server (NestJS ưu tiên)
- `apps/admin`: Admin Dashboard (Next.js App Router)
- `apps/landing`: Landing Page (Next.js, SEO)
- `apps/user`: User Page (Next.js, mobile-first)
- `packages/utils`: utilities thuần
- `packages/config`: env + config schema
- `packages/shared-ui`: shared UI components (web)

## 2) Backend layering (NestJS)

Mỗi module tính năng chia 3 lớp rõ ràng:

- **controller (presentation layer)**:
  - Nhận request, parse/validate DTO, gọi service.
  - Không chứa business logic.
- **service (application layer)**:
  - Chứa business logic, orchestration, transaction boundary (nếu cần).
  - Gọi repository để truy cập dữ liệu.
- **repository (data access layer)**:
  - Wrap Prisma client, chỉ làm CRUD/query.
  - Không chứa business logic.

Khuyến nghị thêm:

- **domain** (optional, khi phức tạp): entity/value object/policy.
- **mapper**: mapping Prisma model <-> DTO response khi cần.

## 3) API design

- REST chuẩn, resource-based.
- Versioning: `/api/v1`.
- Pagination: `page`, `pageSize` (hoặc `cursor` khi cần).
- Response shape thống nhất:
  - `data`
  - `meta` (pagination, etc.)
  - `error` (khi lỗi)

## 4) Error handling (global)

- Có **global exception filter / middleware**:
  - Map lỗi validation -> 400
  - Unauthorized -> 401
  - Forbidden -> 403
  - Not found -> 404
  - Conflict -> 409
  - Unexpected -> 500
- Error response không leak stacktrace ở production.

## 5) Auth & RBAC

- JWT access token + refresh token.
- Refresh token lưu dạng **hash** trong DB.
- RBAC:
  - `ADMIN`
  - `LANDLORD` (Chủ trọ)
  - `TENANT` (Người thuê)
- Guard theo role ở controller level.

## 6) Frontend architecture

- Next.js App Router.
- Tech stack (recommended):
  - State (server): React Query
  - UI: TailwindCSS + shadcn/ui
  - Form: React Hook Form + Zod
  - Chart: Recharts
  - Tree: react-d3-tree (hoặc antd Tree nếu phù hợp admin)
  - Animation: Framer Motion

### Folder structure (bắt buộc cho frontend apps)

```
src/
  app/
  modules/
  components/
  services/
  hooks/
  layouts/
  providers/
  types/
  configs/
```

### Module-based design (bắt buộc)

- Mỗi feature là 1 module trong `src/modules/<feature>/`
- Modules canonical:
  - `tenant`
  - `room`
  - `property`
  - `contract`
  - `invoice`

Mỗi module gồm:

- `api.ts`: gọi API (không chứa UI)
- `hooks.ts`: hooks React Query
- `components/`
- `pages/` (nếu cần tách UI theo page)
- `types.ts`

- UI layers:
  - `src/app/`: routes/layout (App Router)
  - `src/components/`: atomic UI (ui/common/feature)
  - `src/layouts/`: layout system (dashboard layout, etc.)
  - `src/providers/`: app-wide providers (React Query, theme, toast)
  - `src/services/`: API clients
  - `src/hooks/`: hooks dùng chung
  - `src/types/`: types cross-module
  - `src/configs/`: config/env frontend
- Data fetching:
  - Admin/User: React Query
  - Landing: ưu tiên server rendering + SEO, hạn chế client JS.

### Data flow (standard)

UI → hook → api → backend

### API layer (reusable)

- `src/services/api-client.ts`:
  - axios instance base
  - inject access token
  - global error handling (map/normalize)
- Không gọi API trực tiếp trong component UI.

### UX & Performance rules

- Loading: skeleton UI
- Error: toast + retry
- Empty: empty state + CTA
- Optimistic update: dùng React Query mutation khi phù hợp
- Performance:
  - lazy load tree children (không load full tree 1 lần)
  - React Query cache
  - debounce search/filter

### UI code rules

- component < 200 dòng
- tách logic ra hooks/modules

### UI design system (bắt buộc cho user app)

- Tạo design system trong `src/components/ui/`:
  - `button`, `input`, `select`, `card`, `badge`, `table`, `modal`, `drawer`
- Layout system:
  - `src/layouts/dashboard-layout.tsx` gồm sidebar + header + content




