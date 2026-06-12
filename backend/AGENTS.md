# AGENTS.md — Backend (NestJS)

> Đây là hướng dẫn dành riêng cho **`backend/`**. Đọc thêm `../AGENTS.md` để biết các quy tắc cấp monorepo.

## 1. Tổng Quan

Enterprise-grade **NestJS 11** backend — TypeScript, PostgreSQL + TypeORM, JWT auth (RS256), CQRS, i18n, AWS S3, multi-runtime (Node/Bun/Deno), với NATS microservice scaffolding (disabled by default).

**Package Manager**: `pnpm` — bắt buộc, không dùng npm/yarn.

## 2. Cấu Trúc Source Code

```
backend/
├── src/
│   ├── modules/           # Feature modules (CQRS pattern)
│   │   ├── auth/          # Authentication & Authorization
│   │   ├── user/          # User management
│   │   ├── post/          # Post management
│   │   ├── mailer/        # Email sending
│   │   └── health-checker/# Health check endpoint
│   ├── shared/            # Shared services (ApiConfigService, etc.)
│   ├── common/            # Common utilities
│   ├── decorators/        # Custom decorators
│   ├── guards/            # Global guards
│   ├── filters/           # Exception filters
│   ├── interceptors/      # Request/Response interceptors
│   ├── pipes/             # Validation pipes
│   ├── interfaces/        # TypeScript interfaces
│   ├── constants/         # App-wide constants
│   ├── validators/        # Custom validators
│   ├── i18n/              # Internationalization files
│   ├── database/          # DB migrations & seeding
│   ├── app.module.ts      # Root module
│   └── main.ts            # Bootstrap entry point
├── test/                  # E2E tests
├── docs/                  # Architecture docs
├── CLAUDE.md              # (Legacy — nội dung đã được hợp nhất vào AGENTS.md)
├── docker-compose.yml     # Postgres + pgAdmin + Redis
├── biome.json             # Primary formatter config
└── .env.example           # Environment variables template
```

## 3. Lệnh Phát Triển

```bash
# Development
pnpm start:dev          # Vite hot-reload (KHUYẾN NGHỊ)
pnpm nest:start:dev     # NestJS CLI watch mode

# Build
pnpm build:prod         # Production build

# Testing
pnpm test               # Jest unit tests
pnpm test:e2e           # E2E tests (cần Docker services)
pnpm test:cov           # Coverage report
pnpm test -- --testNamePattern="<tên test>"  # Chạy test cụ thể

# Code Quality
pnpm lint               # ESLint
pnpm lint:fix           # ESLint autofix

# Code Generation
pnpm generate           # NestJS schematics (awesome-nestjs-schematics)
pnpm g                  # Shorthand

# Database Migrations (BẮT BUỘC cho mọi thay đổi schema)
pnpm migration:generate -- --name=<TênMigration>
pnpm migration:run
pnpm migration:revert
```

## 4. Kiến Trúc & Patterns

### 4.1 Module Structure (CQRS)

Mỗi feature module trong `src/modules/` nên có cấu trúc:

```
<module>/
├── commands/           # CQRS Commands + Handlers
├── queries/            # CQRS Queries + Handlers
├── events/             # Domain Events
├── dtos/               # Data Transfer Objects
├── entities/           # TypeORM Entities (ONE entity per module)
├── <module>.controller.ts
├── <module>.service.ts
└── <module>.module.ts
```

### 4.2 Entity Ownership

- **Mỗi entity thuộc về đúng một module**. Không import entity của module khác trực tiếp.
- Cần dữ liệu từ module khác → gọi **Service** của module đó.

### 4.3 Shared Services

- Các service dùng chung (config, mail, AWS, etc.) đặt trong `src/shared/`.
- `ApiConfigService` là service config chính — luôn inject thay vì đọc `process.env` trực tiếp.

### 4.4 Global Registrations

- Global filters, interceptors, pipes đăng ký trong `src/main.ts`.
- NATS microservice: bật/tắt qua env `NATS_ENABLED=true`.
- Swagger: truy cập `/documentation` khi `ENABLE_DOCUMENTATION=true`.

## 5. Quy Tắc Code Bắt Buộc

### 5.1 ESM Imports — Luôn Thêm `.ts` Extension

```typescript
// ✅ Đúng
import { UserService } from './user.service.ts';
import type { UserDto } from './user.dto.ts';

// ❌ Sai
import { UserService } from './user.service';
```

### 5.2 Type Imports

Dùng `import type` cho type-only imports (VerbatimModuleSyntax enabled):

```typescript
import type { UserDto } from './user.dto.ts';
import type { PageDto } from '../../common/dto/page.dto.ts';
```

### 5.3 Controller — ApiOperation

Mọi endpoint controller **bắt buộc** có `@ApiOperation`:

```typescript
@Get(':id')
@ApiOperation({ summary: 'Get user by ID' })
async getUser(@UUIDParam('id') id: Uuid): Promise<UserDto> {}
```

### 5.4 TypeScript Strictness

- **Không dùng `any`** — dùng `unknown` nếu kiểu chưa xác định.
- Tất cả strict flags đều bật (xem `tsconfig.json`).

### 5.5 Database — Pessimistic Locking

Khi xử lý giao dịch liên quan đến ví điểm / ví tiền:

```typescript
// BẮT BUỘC: SELECT FOR UPDATE khi modify wallet/points
const wallet = await this.walletRepo.findOne({
  where: { userId },
  lock: { mode: 'pessimistic_write' },
});
```

### 5.6 Input Sanitization

Strip HTML/Script tags trên mọi text input từ user trước khi ghi DB.

## 6. Testing

- **Unit tests**: colocated với source, đặt tên `*.spec.ts`
- **E2E tests**: thư mục `test/`, cần Docker services chạy trước
- **E2E prerequisite**: `docker-compose up -d postgres`

```bash
# Chạy test cụ thể
pnpm test -- --testNamePattern="should create user"

# E2E
docker-compose up -d postgres
pnpm test:e2e
```

## 7. Environment Setup

```bash
cp .env.example .env
# Cấu hình các biến sau:
```

| Variable               | Mô tả                                      |
| ---------------------- | ------------------------------------------ |
| `DB_HOST/PORT/NAME/...`| PostgreSQL connection                      |
| `JWT_PRIVATE_KEY`      | RSA private key (RS256)                    |
| `JWT_PUBLIC_KEY`       | RSA public key                             |
| `CORS_ORIGINS`         | Danh sách origins cho phép (comma-separated)|
| `REDIS_URL`            | Redis connection URL                       |
| `NATS_ENABLED`         | `true` để bật NATS microservice           |
| `ENABLE_DOCUMENTATION` | `true` để bật Swagger tại `/documentation` |

Docker services:
```bash
docker-compose up -d    # Khởi động Postgres + pgAdmin (port 8080) + Redis
```

## 8. Code Formatting

**Biome** là formatter/linter chính, ESLint chạy bổ sung:

```bash
# Biome
pnpm exec biome lint --write src/
pnpm exec biome format --write src/

# ESLint
pnpm lint:fix
```

Pre-commit hooks (Husky + lint-staged): tự động chạy `biome lint --write` → `eslint --fix` trên staged `.ts` files.

## 9. Naming Conventions

| Loại            | Convention               | Ví dụ                        |
| --------------- | ------------------------ | ---------------------------- |
| Class/Type/Enum | `PascalCase`             | `UserService`, `OrderStatus` |
| Variable/Method | `camelCase`              | `getUserById`, `isActive`    |
| File            | `kebab-case`             | `user.service.ts`            |
| Env Variables   | `SCREAMING_SNAKE_CASE`   | `DB_HOST`, `JWT_PRIVATE_KEY` |
| Boolean vars    | Prefix `is/has/should`   | `isAuthenticated`, `hasRole` |

## 10. Multi-Runtime Support

Project hỗ trợ **Node.js, Bun, và Deno**. Cấu hình:
- `deno.json` — Deno config
- `.swcrc` — SWC transpiler config
- Tránh dùng Node.js-specific APIs nếu không cần thiết.
