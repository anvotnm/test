# GitHub Copilot Custom Instructions for Base Stack

## Project Overview

This is a **React starter kit** (Base Stack) that provides a production-ready foundation for building modern web applications. The project is a pnpm workspace monorepo managed with Turborepo, containing multiple applications and shared packages.

## Project Structure

```
frontend/
├── apps/
│   ├── web/          # Main Vite + React application
│   └── docs/         # Next.js documentation site
├── packages/
│   ├── ui/           # Shared React Aria UI components
│   ├── lib/          # Shared utilities and libraries
│   ├── eslint-config/    # Shared ESLint configurations
│   └── typescript-config/ # Shared TypeScript configurations
```

## Technology Stack

### Core Framework & Tools

- **React 19** with TypeScript
- **Vite** for the main web application
- **Next.js** for documentation
- **pnpm** for package management
- **Turborepo** for monorepo orchestration

### Key Libraries

- **@tanstack/react-router** - Type-safe routing with file-based routing
- **@tanstack/react-query** - Data fetching and state management
- **React Aria Components** - Accessible, unstyled UI primitives
- **Tailwind CSS** - Utility-first CSS framework
- **Zod** - TypeScript-first schema validation
- **React Hook Form** - Form handling
- **Axios** - HTTP client

### Development Tools

- **TypeScript 5.9+** for type safety
- **Prettier** for code formatting
- **ESLint** for linting
- **Lefthook** for git hooks

## Code Style & Formatting

### Prettier Configuration

Follow the Prettier settings defined in `.prettierrc`:

- **No semicolons** (`semi: false`)
- **Single quotes** for strings (`singleQuote: true`)
- **Trailing commas** everywhere (`trailingComma: 'all'`)
- **Print width**: 120 characters
- **Tab width**: 4 spaces
- **Arrow function parens**: avoid when possible (`arrowParens: 'avoid'`)

### Example:

```typescript
// ✅ Good
const fetchUser = async (id: string) => {
    const response = await axios.get(`/api/users/${id}`)
    return response.data
}

// ❌ Bad - has semicolons, wrong quotes, wrong spacing
const fetchUser = async (id: string) => {
    const response = await axios.get('/api/users/' + id)
    return response.data
}
```

## TypeScript Guidelines

### General Rules

- Use **strict mode** TypeScript
- Prefer `interface` for object shapes, `type` for unions/intersections
- Avoid `any` when possible (note: `@typescript-eslint/no-explicit-any` is disabled)
- Use proper typing for React components and props

### Import Patterns

- Use workspace aliases: `@workspace/ui`, `@workspace/lib`
- Use path aliases where configured (e.g., `@/` for src in web app)
- Organize imports: React imports first, then external libraries, then internal imports

### Example:

```typescript
import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@workspace/ui/components/Button'
import { cn } from '@workspace/ui/lib/utils'
import { api } from '@/shared/lib/api'
```

## React & Component Guidelines

### Component Patterns

- Use **functional components** with hooks
- Prefer **React Aria Components** for UI primitives (accessible by default)
- Use the **'use client'** directive for client-side only components
- Follow composition patterns with compound components

### React Aria Components

When building UI components:

- Extend React Aria component props using their TypeScript types
- Use `composeRenderProps` for className composition
- Leverage built-in states: `data-[focused]`, `data-[disabled]`, `aria-invalid`
- Use the `cn()` utility for conditional class merging

### Example Component:

```typescript
'use client'

import React from 'react'
import {
    Button as AriaButton,
    ButtonProps as AriaButtonProps,
    composeRenderProps,
} from 'react-aria-components'
import { cn } from '@workspace/ui/lib/utils'

interface ButtonProps extends AriaButtonProps {
    variant?: 'primary' | 'secondary' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
}

const Button = ({ className, variant = 'primary', size = 'md', ...props }: ButtonProps) => {
    return (
        <AriaButton
            className={composeRenderProps(className, className =>
                cn(
                    'rounded-sm font-medium transition-all',
                    'data-[focused]:outline-none data-[focused]:ring-2',
                    'data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed',
                    variant === 'primary' && 'bg-primary text-primary-foreground',
                    size === 'md' && 'px-4 py-2',
                    className,
                ),
            )}
            {...props}
        />
    )
}
```

### State Management

- Use **TanStack Query** for server state
- Use **React hooks** (useState, useReducer) for local state
- Use **@xstate/store** for complex state machines when needed
- Prefer **React Hook Form** with Zod validation for forms

### Routing

- Use **TanStack Router** with file-based routing
- Route files go in `apps/web/src/routes/`
- Use type-safe navigation and route parameters
- The route tree is auto-generated in `routeTree.gen.ts`

## Naming Conventions

### Files & Directories

- **PascalCase** for component files: `Button.tsx`, `UserProfile.tsx`
- **camelCase** for utility files: `api.ts`, `utils.ts`
- **kebab-case** for route files: `index.tsx`, `__root.tsx`

### Variables & Functions

- **camelCase** for variables and functions: `userName`, `fetchUserData()`
- **PascalCase** for components and classes: `UserCard`, `DataTable`
- **SCREAMING_SNAKE_CASE** for constants: `API_BASE_URL`, `MAX_RETRIES`

### TypeScript Types

- **PascalCase** for types and interfaces: `UserData`, `ApiResponse`
- Prefix interfaces with `I` only if it clarifies (generally avoid)
- Suffix props interfaces with `Props`: `ButtonProps`, `TableProps`

## Testing Requirements

- Tests should be placed alongside the code they test
- Use consistent test file naming: `*.test.ts`, `*.test.tsx`, `*.spec.ts`
- Write tests for:
    - Complex business logic
    - Utility functions
    - Custom hooks
    - Critical user flows

## Package Management

### Workspace Structure

- Use pnpm workspace protocol: `workspace:*` or `workspace:^`
- Shared packages are prefixed with `@workspace/`
- Install dependencies at the appropriate level (root vs package)

### Adding Dependencies

- Run `pnpm add <package>` from the specific workspace package
- Use `pnpm add -w <package>` for root-level dependencies
- Always check for existing packages before adding duplicates

## Build & Development Commands

### Root Level Commands

- `pnpm dev` - Start all applications in development mode
- `pnpm build` - Build all applications
- `pnpm lint` - Lint all packages
- `pnpm format` - Format code with Prettier

### Application Specific

- Web app runs on default Vite port (typically 5173)
- Docs run on port 9009

## Git & Commit Guidelines

### Pre-commit Hooks

- Prettier automatically formats staged files via Lefthook
- Files are auto-staged after formatting
- Ensure all changes are properly formatted before committing

### Commit Messages

- Use clear, descriptive commit messages
- Prefer imperative mood: "Add feature" not "Added feature"
- Reference issues/tickets when applicable

## Security Considerations

### Best Practices

- Never commit sensitive data (API keys, credentials)
- Use environment variables for configuration
- Validate all user input with Zod schemas
- Use proper TypeScript types to prevent runtime errors
- Sanitize data before rendering

### Dependencies

- Keep dependencies up to date
- Review security advisories regularly
- Use `pnpm audit` to check for vulnerabilities

## Documentation Standards

### Code Comments

- Use comments sparingly - prefer self-documenting code
- Add JSDoc comments for public APIs and complex functions
- Include examples in comments when helpful

### Component Documentation

````typescript
/**
 * A customizable button component with multiple variants and sizes.
 *
 * @example
 * ```tsx
 * <Button variant="primary" size="lg" onPress={() => console.log('clicked')}>
 *   Click me
 * </Button>
 * ```
 */
````

## Performance Considerations

### General Guidelines

- Use React.memo() for expensive component renders
- Leverage TanStack Query's caching and refetching strategies
- Use code splitting with TanStack Router's auto code splitting
- Optimize images and assets
- Lazy load components when appropriate

### React Aria

- React Aria Components are already optimized for performance
- They handle accessibility and keyboard interactions efficiently
- Trust their internal optimizations

## Accessibility

### Requirements

- All interactive elements must be keyboard accessible
- Use semantic HTML elements
- Leverage React Aria Components for built-in accessibility
- Test with screen readers when possible
- Ensure proper color contrast ratios

## Additional Guidelines

### CSS & Styling

- Use Tailwind utility classes for styling
- Use `cn()` utility for conditional class merging
- Leverage `tailwind-variants` for component variants
- Keep style definitions close to components

### API Integration

- Use Axios for HTTP requests
- Define API endpoints in `shared/lib/api.ts`
- Use TanStack Query for data fetching
- Implement proper error handling

### Error Handling

- Use try-catch blocks for async operations
- Provide meaningful error messages
- Use toast notifications for user feedback (via sonner)
- Log errors appropriately

## When in Doubt

1. Check existing code for patterns and conventions
2. Follow the React Aria Components documentation for UI patterns
3. Leverage TypeScript's type system for safety
4. Keep changes minimal and focused
5. Write code that is readable and maintainable

## Summary

This is a modern, type-safe React application built with best-in-class tools. When generating code:

- Follow the Prettier configuration strictly
- Use React Aria Components for UI primitives
- Leverage TypeScript for type safety
- Keep accessibility in mind
- Write clean, maintainable code that fits the existing patterns
