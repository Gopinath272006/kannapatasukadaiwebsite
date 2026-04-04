# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## TSDD Eclat — Luxury Fashion Website

- **Artifact**: `artifacts/tsdd-eclat` (React + Vite, previewPath `/`)
- **Theme**: Blush `#F7F1EE`, rose-gold `#B47A67`/`#C8927D`, text `#8E5E4F`
- **Fonts**: Playfair Display (serif headings) + Jost (sans body)
- **Routing**: wouter with Switch/Route
- **State**: CartContext + WishlistContext; cart persisted in `localStorage`
- **Checkout flow**: `/checkout` → `/payment` → `/order-confirmation`
  - Checkout info saved to `sessionStorage('eclat_checkout')`
  - Order details saved to `sessionStorage('eclat_order')`
  - Cart cleared on successful payment
- **Pages**: Home, Shop, ProductDetail, Collections, CollectionDetail, Lookbook, About, Journal, Contact, FAQ, SizeGuide, Checkout, Payment, OrderConfirmation
- **Mobile**: BottomNav (`md:hidden`), desktop full Navbar with mega menu

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
