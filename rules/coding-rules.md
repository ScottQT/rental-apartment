# Coding Rules (Single Source of Truth)

## 1) Nguyên tắc chung

- **Ngôn ngữ**: TypeScript cho toàn bộ code (backend + frontend + packages).
- **Code chất lượng production**: rõ ràng, có typing, có validation, có error handling.
- **Clean code**: hàm ngắn, tên rõ nghĩa, hạn chế side-effects, ưu tiên composition.
- **DRY & SOLID**: tái sử dụng qua `packages/*`, không copy-paste logic giữa apps.
- **Không hardcode**: URL/API base, role, status, config phải đi qua config layer.
- **UI system (user app)**: ưu tiên design system + component tái sử dụng, không copy UI giữa pages.

## 2) Convention đặt tên

- **Folder/file**: `kebab-case` (vd: `auth-service.ts`, `user-repository.ts`).
- **Class/Type/Interface**: `PascalCase`.
- **Function/variable**: `camelCase`.
- **Constant**: `SCREAMING_SNAKE_CASE` (chỉ khi là constant thật sự).
- **API route**: RESTful, `kebab-case`, versioning: `/api/v1/...`.

## 3) Structure & import

- **Không import vòng**: tách `domain` / `data` / `presentation`.
- **Barrel exports**: tránh lạm dụng; chỉ dùng ở boundary (module/package public API).
- **Shared code**:
  - `packages/utils`: helpers thuần, không phụ thuộc framework.
  - `packages/config`: config schema + env validation.
  - `packages/shared-ui`: component UI dùng chung (web).

## 4) Validation & typing

- **Backend**: dùng `class-validator` + DTO (NestJS) hoặc `zod` (Express).
- **Frontend**: dùng `zod` cho form/input validation khi cần.
- **Không dùng `any`**; nếu bắt buộc thì isolate và giải thích lý do.

## 5) Logging

- Backend phải có logger thống nhất (NestJS `Logger` hoặc `pino`).
- Log theo level: `debug/info/warn/error`.
- Không log dữ liệu nhạy cảm (password, refresh token, OTP).

## 6) Testing (baseline)

- Unit test cho core business/service (ưu tiên).
- E2E cho auth + các endpoint critical khi feature tăng dần.

