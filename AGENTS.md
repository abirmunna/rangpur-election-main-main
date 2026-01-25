# AGENTS.md

This file contains guidelines for AI coding agents working in this codebase.

## Project Overview

**Rangpur Division Election Portal** - A Next.js 16 full-stack web application for tracking election information (candidates, polling stations, security updates, incidents) for Bangladesh's National Parliament Election 2026 in Rangpur Division.

**Tech Stack**: Next.js 16 (App Router), React 19, TypeScript, MongoDB/Mongoose, NextAuth 5, TailwindCSS 4, shadcn/ui, React Hook Form, Zod

## Build, Lint & Test Commands

### Development
```bash
npm run dev          # Start dev server on http://localhost:3000
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
```

### Testing
**⚠️ No testing framework configured.** To add tests, install Jest/Vitest + React Testing Library or Playwright/Cypress.

### Single Test Execution
Not applicable - no test framework present.

## Project Structure

```
src/
├── app/              # Next.js App Router
│   ├── (app)/       # Protected routes (requires auth)
│   ├── (auth)/      # Public auth routes (login/signup)
│   └── api/         # API routes (NextAuth)
├── components/      # React components
│   ├── ui/          # shadcn/ui primitives (15 components)
│   ├── loading/     # Skeleton loaders
│   └── *Dialog.tsx  # CRUD dialogs
├── models/          # Mongoose schemas
├── services/        # Business logic layer (server actions)
├── lib/             # Utilities and helpers
├── types/           # TypeScript type definitions
├── auth.ts          # NextAuth configuration
└── routes.ts        # Route definitions & access control
```

## Code Style Guidelines

### Imports
- **Order**: React → Next.js → External libs → Internal (@/) → Relative imports
- **Path aliases**: Always use `@/*` for src imports, never relative paths like `../../`
- **Example**:
```typescript
'use client'

import * as React from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { getDistrictById } from "@/lib/districts"
import { getCandidatesByUpazila } from "@/services/candidate.service"
import { Candidate } from "@/types"
```

### Directives
- Server actions: Add `'use server'` at top of service files
- Client components: Add `'use client'` at top when using hooks, state, or browser APIs
- No directive needed for Server Components (default in App Router)

### Formatting
- **Indentation**: 4 spaces (not tabs)
- **Quotes**: Double quotes for strings, JSX attributes
- **Semicolons**: Optional (not used in this codebase)
- **Line length**: Keep reasonable (~100-120 chars)
- **Trailing commas**: Not used in this codebase

### TypeScript Types
- **Strict mode enabled** - all code must be type-safe
- **Interfaces over types** for object shapes (models, props)
- **Type imports**: Use `import type` for type-only imports
- **Model types**: Define in `src/types/index.ts`
- **Component props**: Always define interface for component props
- **Avoid `any`**: Use proper types or `unknown` with type guards
- **MongoDB IDs**: Models use `_id`, frontend uses both `id` and `_id` as strings

Example:
```typescript
interface CandidateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    candidate?: Candidate
    districtId: string
    upazilaId: string
    onSuccess: () => void
}
```

### Naming Conventions
- **Components**: PascalCase (e.g., `CandidateDialog`, `DistrictCard`)
- **Files**: Match component name (e.g., `CandidateDialog.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useAuth`)
- **Services**: camelCase with `.service.ts` suffix (e.g., `candidate.service.ts`)
- **Models**: PascalCase with `.ts` suffix, export as `*Model` (e.g., `CandidateModel`)
- **Constants**: UPPER_SNAKE_CASE for true constants
- **Enums/Types**: PascalCase
- **Variables**: camelCase

### Component Patterns
- **Prefer React Server Components** by default
- Use `'use client'` only when necessary (hooks, state, browser APIs, event handlers)
- **Hooks order**: Import hooks from React, then custom hooks
- **State management**: useState for local, server actions for data mutations
- **Data fetching**: Server actions in services layer, called from Server Components or useEffect
- **Forms**: React Hook Form + Zod validation
- **Dialogs**: shadcn Dialog with controlled state

### MongoDB/Mongoose Patterns
- **Connection**: Always call `await dbConnect()` before database operations
- **Models**: Use cached models pattern to prevent recompilation
```typescript
export const UserModel =
    (mongoose.models.User as mongoose.Model<IUser>) ||
    mongoose.model<IUser>("User", UserSchema);
```
- **Lean queries**: Use `.lean()` for read-only operations
- **ID conversion**: Convert MongoDB `_id` to string for frontend
```typescript
return candidates.map(c => ({
    ...c,
    id: (c._id as any).toString(),
    _id: (c._id as any).toString()
}))
```

### Service Layer (Server Actions)
- All services must be marked with `'use server'`
- **Authorization**: Check permissions before mutations using `checkAdmin(upazilaId)`
- **Revalidation**: Call `revalidatePath()` after data mutations
- **Error handling**: Wrap in try-catch, log errors, return empty arrays/objects for queries
- **Return values**: Use `JSON.parse(JSON.stringify())` for Mongoose documents

Example service:
```typescript
'use server'

import dbConnect from "@/lib/db";
import { CandidateModel } from "@/models/Candidate";
import { checkAdmin } from "./auth.service";
import { revalidatePath } from "next/cache";

export async function createCandidate(data: Omit<Candidate, "_id" | "id">) {
    await checkAdmin(data.upazilaId);
    await dbConnect()
    
    const newCandidate = await CandidateModel.create(data)
    revalidatePath(`/district/${data.districtId}/${data.upazilaId}/candidates`)
    return JSON.parse(JSON.stringify(newCandidate))
}
```

### Error Handling
- **Services**: Try-catch blocks, console.error for logging, return safe defaults
- **Client components**: Toast notifications via `sonner` for user feedback
- **Confirmations**: Use `confirm()` for destructive actions
- **Loading states**: Always manage loading state during async operations

Example:
```typescript
try {
    await deleteCandidate(candidate._id!, district.id, upazila?.id!)
    toast.success("Candidate deleted successfully")
    fetchData()
} catch (error) {
    toast.error("Failed to delete candidate")
}
```

### UI/UX Patterns
- **Icons**: Lucide React (e.g., `<ArrowLeft className="h-4 w-4" />`)
- **Toast notifications**: Use `sonner` toast for success/error messages
- **Loading states**: Use skeleton components from `components/loading/`
- **Styling**: TailwindCSS utility classes, use `cn()` helper for conditional classes
- **Theme**: Support light/dark modes via `next-themes`
- **Spacing**: Consistent spacing with Tailwind (e.g., `space-y-4`, `gap-4`)

### Environment Variables
Required in `.env.local`:
```bash
MONGODB_URI=          # MongoDB connection string
NEXTAUTH_SECRET=      # NextAuth JWT secret
NODE_ENV=development  # or production
```

## Important Notes

- **React Compiler**: Enabled in `next.config.ts` - avoid manual memoization patterns
- **MongoDB Connection**: Uses global caching to prevent connection exhaustion
- **Authentication**: Role-based access (superadmin + 8 district roles)
- **Route Protection**: Middleware handles auth, services validate permissions
- **No test coverage**: Tests need to be added before making critical changes
- **District Data**: 8 districts, 60+ upazilas hardcoded in `lib/districts.ts`
