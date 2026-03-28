# Apartment Rental Management (Monorepo)

Hệ thống quản lý nhà trọ fullstack gồm:

- Backend: NestJS + Prisma + PostgreSQL
- Frontend:
  - Admin Dashboard (Next.js)
  - Landing Page (Next.js, SEO)
  - User Page (Next.js, mobile-first)

## Rules (bắt buộc)

Trước khi code, agent/dev phải đọc:

- `rules/coding-rules.md`
- `rules/architecture-rules.md`
- `rules/feature-rules.md`

## Cấu trúc thư mục

```
apps/
  backend/
  admin/
  landing/
  user/
packages/
  config/
  shared-ui/
  utils/
rules/
```

## Dev setup (sẽ hoàn thiện khi scaffold)

- Cài Node.js LTS
- Khuyến nghị dùng `pnpm`

