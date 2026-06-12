# AGENTS.md — Loyawin Monorepo

> Hướng dẫn này áp dụng cho **toàn bộ repository**. Các thư mục con (`backend/`, `frontend/`) có file `AGENTS.md` riêng bổ sung thêm quy tắc cụ thể.

## 1. Tổng Quan Dự Án

**LoyaWin** là nền tảng **SaaS Loyalty** đa thương hiệu (multi-brand). Mỗi Brand (thương hiệu thuê nền tảng) có cấu hình độc lập về hạng thành viên, tích điểm, và phần thưởng.

### Tech Stack

| Layer      | Technology                                         |
| ---------- | -------------------------------------------------- |
| Backend    | NestJS 11, TypeScript, PostgreSQL, TypeORM, CQRS   |
| Frontend   | React 19, Vite, TanStack Router, TanStack Query    |
| Monorepo   | Nx (orchestration) + Turborepo (frontend packages) |
| Auth       | JWT RS256                                          |
| Package Mgr| `pnpm` — **BẮT BUỘC dùng pnpm, không dùng npm/yarn** |

## 2. Cấu Trúc Repository

```
Loyawin/
├── backend/          # NestJS API — xem backend/AGENTS.md
├── frontend/         # React Turborepo — xem frontend/AGENTS.md
├── openspec/         # OpenSpec change management (proposals, specs, tasks)
│   ├── changes/      # Các change đang thực hiện
│   └── specs/        # Tài liệu đặc tả kỹ thuật
├── .agent/           # Cấu hình AI Agent (rules, skills, workflows)
├── PRD.md            # Product Requirements Document
├── nx.json           # Nx workspace config
└── package.json      # Root package (Nx scripts)
```

## 3. Lệnh Chính (Root Level)

```bash
# Cài đặt dependencies
npm install                         # Cài Nx ở root
npm run nx -- run backend:install   # Cài deps backend
npm run nx -- run frontend:install  # Cài deps frontend

# Chạy development
npm run dev                         # Chạy cả backend + frontend cùng lúc

# Chạy riêng lẻ
npm run nx -- run backend:dev       # Chỉ backend
npm run nx -- run frontend:dev      # Chỉ frontend

# Build & Lint
npm run build                       # Build toàn bộ
npm run lint                        # Lint toàn bộ
```

## 4. Quy Tắc Business Bắt Buộc (Domain Rules)

> Các quy tắc này áp dụng cho **cả backend lẫn frontend** và không được vi phạm.

### 4.1 Dữ Liệu & Thời Gian

- **UTC-only Storage**: 100% timestamp trong DB lưu theo **UTC**. Frontend tự convert sang múi giờ thiết bị.
- **Point Math — Floor**: Điểm tích lũy luôn là **số nguyên dương (Integer)**, làm tròn **xuống (Floor)**. Ví dụ: `123.99 pts → 123 pts`.
- **Negative Balance**: Hệ thống cho phép số dư ví điểm **âm** (khi void transaction). Nếu `balance < 0`, khóa cứng API và ẩn UI đổi voucher.

### 4.2 Chống Spam & Race Condition

- **Frontend**: Tất cả nút giao dịch (Claim Voucher, Submit Form...) **bắt buộc** kích hoạt `Loading/Lock UI` ngay sau click đầu tiên cho đến khi nhận kết quả từ backend.
- **Backend**: Áp dụng **Pessimistic Locking** (`SELECT FOR UPDATE`) trên dòng dữ liệu ví điểm/ví tiền khi xử lý giao dịch để triệt tiêu race condition.

### 4.3 GDPR & Xóa Tài Khoản

- **Không dùng SQL `DELETE` vật lý** khi xóa tài khoản user.
- Thay thế bằng **Anonymization**: ghi đè dữ liệu cá nhân thành `GDPR_Deleted_[Datetime_Hash]`.
- User tái đăng ký với email cũ = **Fresh User** hoàn toàn mới, không kế thừa lịch sử.

### 4.4 Security

- **Sanitize Input**: Backend bắt buộc **Strip HTML/Script Tags** trên mọi input text trước khi ghi DB.
- **No Hardcoded Secrets**: API keys, passwords, tokens phải qua **biến môi trường** (`.env`).
- **No `any` in TypeScript**: Dùng `unknown` nếu kiểu chưa xác định.

## 5. Quy Ước Git

**Branch naming:**
```
feature/<tên-tính-năng>
fix/<tên-lỗi>
```

**Flow:** `feature/*` → `develop` → `main`

**Commit format** (Conventional Commits):
```
feat(user): add profile image upload
fix(auth): handle expired refresh tokens
chore(deps): upgrade typeorm to 0.3.21
```

Pre-commit hooks chạy Biome + ESLint tự động trên staged files.

## 6. Code Style Chung

- **File header**: Mọi file tạo mới hoặc chỉnh sửa đáng kể **phải có** header `// AI Coding` ở dòng đầu (xem `.agent/rules/clean-code.md`).
- **SOLID + DRY + KISS + YAGNI**: Áp dụng triệt để.
- **Hàm ngắn**: < 30 dòng, tối đa 3 tham số (nếu hơn, dùng object).
- **Naming**: `PascalCase` class/type/enum, `camelCase` var/function, `kebab-case` file, `SCREAMING_SNAKE_CASE` env vars.

## 7. OpenSpec Workflow

Dự án sử dụng **OpenSpec** để quản lý thay đổi:

- `/opsx-propose` → Tạo proposal mới
- `/opsx-apply` → Triển khai task từ proposal
- `/opsx-archive` → Archive change đã hoàn thành
- `/opsx-explore` → Khám phá/brainstorm trước khi propose

Tất cả specs nằm trong `openspec/specs/`, changes trong `openspec/changes/`.

## 8. Scripts

Mọi script automation phải đặt trong thư mục `/scripts` của project tương ứng (`backend/scripts/` hoặc `frontend/scripts/`), không tạo tại root.
