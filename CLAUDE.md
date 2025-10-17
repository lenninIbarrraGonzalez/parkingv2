# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **parkinkv2**, a parking management application built with Next.js 15, React 19, and TypeScript. The project uses the App Router architecture and is optimized with Turbopack for fast builds and hot module replacement.

## Development Commands

**Start development server:**
```bash
npm run dev
```
Server runs at http://localhost:3000 with Turbopack enabled for fast refresh.

**Build for production:**
```bash
npm run build
```
Uses Turbopack for optimized production builds.

**Start production server:**
```bash
npm start
```

**Lint code:**
```bash
npm run lint
# or just:
eslint
```

## Technology Stack

- **Framework**: Next.js 15.5.5 (App Router)
- **React**: 19.1.0
- **TypeScript**: Strict mode enabled
- **Styling**: Tailwind CSS v4 with PostCSS
- **Fonts**: Geist Sans and Geist Mono (loaded via next/font)
- **Build Tool**: Turbopack (enabled by default)
- **Linting**: ESLint with next/core-web-vitals and next/typescript configs

## Architecture

### App Router Structure
The project uses Next.js App Router (`app/` directory):
- `app/layout.tsx` - Root layout with metadata, font configuration, and global styles
- `app/page.tsx` - Home page component
- `app/globals.css` - Global styles with Tailwind directives and CSS custom properties

### TypeScript Configuration
- Path alias: `@/*` maps to the root directory
- Target: ES2017
- Strict mode enabled
- Module resolution: bundler (optimized for Next.js)

### Styling System
Tailwind CSS v4 uses an inline theme configuration in `globals.css`:
- CSS custom properties for theming (`--background`, `--foreground`)
- Automatic dark mode via `prefers-color-scheme`
- Font variables: `--font-geist-sans` and `--font-geist-mono`

### Font Loading
Fonts are loaded in `app/layout.tsx` using `next/font/google`:
- Geist Sans: primary sans-serif font
- Geist Mono: monospace font for code
- Both use Latin subset and are exposed as CSS variables

## Key Files

- `next.config.ts` - Next.js configuration (currently minimal)
- `tsconfig.json` - TypeScript compiler options with path aliases
- `eslint.config.mjs` - ESLint flat config with Next.js presets
- `postcss.config.mjs` - PostCSS configuration for Tailwind
- `package.json` - All scripts use Turbopack flags for performance

## Development Notes

- **Turbopack is enabled** by default in both dev and build scripts for faster performance
- The app uses **React 19**, which may have different behavior than React 18
- **Strict TypeScript** is enabled - all type errors must be resolved
- The project is configured for **automatic dark mode** based on system preferences
