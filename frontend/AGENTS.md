# AGENTS.md — Frontend (React + Turborepo)

> Đây là hướng dẫn dành riêng cho **`frontend/`**. Đọc thêm `../AGENTS.md` để biết các quy tắc cấp monorepo.

## 1. Tổng Quan

Frontend monorepo quản lý bởi **Turborepo**, sử dụng **pnpm workspaces**. Stack chính: React 19, Vite, TanStack Router, TanStack Query, Tailwind CSS.

**Package Manager**: `pnpm` — bắt buộc, không dùng npm/yarn.

## 2. Cấu Trúc Workspace

```
frontend/
├── apps/
│   └── web/                    # Ứng dụng Admin Web chính
│       ├── src/
│       │   ├── routes/         # TanStack Router file-based routing
│       │   │   ├── __root.tsx  # Root layout
│       │   │   ├── index.tsx   # Trang chủ (/)
│       │   │   ├── admin.tsx   # Admin layout wrapper
│       │   │   └── admin/      # Admin sub-routes
│       │   │       ├── index.tsx        # Dashboard (/admin)
│       │   │       ├── products.tsx     # Products (/admin/products)
│       │   │       ├── users.tsx        # Users (/admin/users)
│       │   │       └── settings.tsx     # Settings (/admin/settings)
│       │   ├── shared/         # App-level shared code
│       │   │   ├── components/ # Shared components
│       │   │   ├── layouts/    # Layout components
│       │   │   └── lib/        # Utilities, hooks, API clients
│       │   ├── routeTree.gen.ts # Auto-generated (ĐỪNG SỬA THỦ CÔNG)
│       │   └── main.tsx        # Entry point
│       └── vite.config.js
├── packages/
│   ├── ui/                     # @workspace/ui — Shared UI component library
│   │   └── src/                # Components (shadcn/ui based)
│   ├── lib/                    # @workspace/lib — Shared utilities
│   │   └── src/
│   ├── eslint-config/          # @workspace/eslint-config — ESLint shared config
│   └── typescript-config/      # @workspace/typescript-config — TS base configs
├── turbo.json                  # Turborepo task pipeline
└── pnpm-workspace.yaml         # pnpm workspace config
```

## 3. Lệnh Phát Triển

```bash
# Từ thư mục frontend/

# Development
pnpm run dev              # Chạy tất cả apps ở chế độ dev

# Build
pnpm run build            # Build toàn bộ workspace (theo Turborepo pipeline)

# Code Quality
pnpm run lint             # Lint toàn bộ
pnpm run format           # Format code

# Từ apps/web/ cụ thể
pnpm run dev              # Vite dev server
pnpm run build            # Vite build
pnpm run serve            # Preview production build
```

## 4. Routing — TanStack Router

Project dùng **TanStack Router** với **file-based routing**.

### 4.1 Quy Tắc Quan Trọng

- **KHÔNG tạo route thủ công trong `routeTree.gen.ts`** — file này được **auto-generate** bởi Vite plugin khi chạy `pnpm dev`.
- Tạo route mới = tạo file trong `src/routes/`, router plugin tự cập nhật `routeTree.gen.ts`.

### 4.2 Cấu Trúc File Route

```
routes/
├── __root.tsx              # Root route (layout toàn cục)
├── index.tsx               # Route: /
├── admin.tsx               # Route layout: /admin (wrapper)
└── admin/
    ├── index.tsx           # Route: /admin/
    ├── products.tsx        # Route: /admin/products
    ├── users.tsx           # Route: /admin/users
    └── settings.tsx        # Route: /admin/settings
```

### 4.3 Tạo Route Mới

```typescript
// src/routes/admin/my-feature.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/admin/my-feature')({
  component: MyFeaturePage,
});

function MyFeaturePage() {
  return <div>My Feature</div>;
}
```

## 5. Data Fetching — TanStack Query

Dùng **TanStack Query** (`@tanstack/react-query`) cho tất cả async data fetching.

```typescript
// Pattern chuẩn
import { useQuery, useMutation } from '@tanstack/react-query';

function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/users'),
  });
}
```

- **Luôn định nghĩa `queryKey` có ý nghĩa** — dùng array pattern `['resource', id]`.
- Tận dụng **query invalidation** sau mutations thay vì refetch thủ công.

## 6. Shared Packages

### @workspace/ui

UI component library dựa trên **shadcn/ui** + **Tailwind CSS**:

```typescript
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
```

- Ưu tiên dùng components từ `@workspace/ui` trước khi tạo component mới.
- Khi cần extend: **extend trong `@workspace/ui`**, không shadow trong app.

### @workspace/lib

Shared utilities, helpers, constants:

```typescript
import { formatDate, formatPoints } from '@workspace/lib';
import { API_ENDPOINTS } from '@workspace/lib/constants';
```

## 7. Component Architecture

### 7.1 Phân Cấp Components

```
@workspace/ui/          # Level 1: Design system primitives (Button, Input, Card...)
└── apps/web/src/
    ├── shared/
    │   └── components/ # Level 2: App-level shared components (DataTable, PageHeader...)
    └── routes/         # Level 3: Route-level page components
```

### 7.2 Quy Tắc

- **File length**: Component files tối đa **200-300 dòng**. Nếu dài hơn → tách thành sub-components hoặc custom hooks.
- **Single Responsibility**: Mỗi component làm một việc.
- **Co-location**: Logic gắn với component đặt cùng thư mục (hooks, types, utils).

### 7.3 Form Handling

Dùng **react-hook-form** + **zod** cho validation:

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
});

function MyForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  });
}
```

## 8. Anti-Spam UI Pattern (BẮT BUỘC)

Theo domain rules của LoyaWin, **mọi nút giao dịch** phải khóa UI sau click đầu tiên:

```typescript
// ✅ Đúng — lock UI khi mutation đang chạy
const mutation = useMutation({ mutationFn: claimVoucher });

<Button
  onClick={() => mutation.mutate(voucherId)}
  disabled={mutation.isPending}
  aria-busy={mutation.isPending}
>
  {mutation.isPending ? 'Đang xử lý...' : 'Claim Voucher'}
</Button>

// ❌ Sai — không có loading state
<Button onClick={() => claimVoucher(voucherId)}>Claim Voucher</Button>
```

## 9. Styling — Tailwind CSS

- Dùng **Tailwind CSS** (đã config trong `@workspace/ui`).
- Tuân theo design tokens đã định nghĩa, không hardcode màu sắc raw.
- **Responsive first**: Mobile → Tablet → Desktop.
- **Dark mode** support nếu được yêu cầu.

## 10. TypeScript

- **Không dùng `any`** — dùng `unknown` hoặc type cụ thể.
- Ưu tiên **interface** cho object shapes, **type** cho unions/intersections.
- Luôn type return values của hooks và API functions.

```typescript
// ✅ Đúng
interface User {
  id: string;
  email: string;
  name: string;
}

async function fetchUser(id: string): Promise<User> {}

// ❌ Sai
async function fetchUser(id: string): Promise<any> {}
```

## 11. API Client

HTTP client dùng **axios**. Pattern chuẩn:

```typescript
// src/shared/lib/api.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// Interceptors xử lý auth, error globally
api.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error),
);
```

- **BẮT BUỘC**: Lấy `baseURL` từ `import.meta.env.VITE_*`, không hardcode URL.

## 12. Turborepo Pipeline

Các task được orchestrate theo pipeline trong `turbo.json`:

```
build → phụ thuộc ^build (packages build trước apps)
lint  → phụ thuộc ^lint
dev   → persistent, không cache
```

**Lưu ý**: Khi modify `@workspace/ui` hoặc `@workspace/lib`, Turborepo tự động rebuild apps phụ thuộc.

## 13. Environment Variables

Tạo `.env.local` trong `apps/web/`:

```bash
VITE_API_URL=http://localhost:3000   # Backend API URL
```

- Biến env trong Vite **bắt buộc** prefix `VITE_` để expose ra client.
- Không expose secrets qua `VITE_*` prefix.
