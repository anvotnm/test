# Loyawin

Welcome to the **Loyawin** project! This is a monorepo that manages the Backend, Frontend, and Admin applications using [Nx](https://nx.dev) to coordinate tasks.

## 🏗 System Architecture

- **Backend**: NestJS, TypeORM, PostgreSQL.
- **Frontend**: React 19, Vite, Tailwind CSS, TanStack Router (managed via Turborepo). Used to implement applications for **Staff** and **Customers**.
- **Admin**: Next.js, Material UI (Vuexy Template). Used to implement the management dashboard for **Admins** and **Branches**.

## 🚀 Getting Started

### 1. Install Global Dependencies
Make sure you have `pnpm` and `Node.js` (>=20) installed on your machine.

### 2. Install Project Dependencies
Run the following command at the root to install Nx:
```bash
npm install
```

Then install the dependencies for both the Backend and Frontend:
```bash
npm run nx -- run backend:install
npm run nx -- run frontend:install
npm run nx -- run admin:install
```

### 3. Run Development Servers
You can start both the backend and frontend simultaneously with a single command:
```bash
npm run dev
```

Or, you can run them individually in separate terminals:
```bash
# Terminal A: Start Backend
npm run nx -- run backend:dev

# Terminal B: Start Frontend
npm run nx -- run frontend:dev

# Terminal B: Start Admin
npm run nx run admin:dev
```

## 📜 Nx Commands
- `npm run build` - Build all projects
- `npm run lint` - Lint all projects
