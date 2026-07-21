# Train And Maintain

A dark-themed, Next.js-based admin dashboard for managing users, documents, project folders, gallery media, submissions, districts, petitions, collectors, and settings.

The current implementation focuses on a polished admin experience with reusable Ant Design components, responsive layouts, and nested detail flows for document and gallery management.

## Highlights

- Dark UI system with shared theme tokens and global CSS variables
- User management list with status tags and conditional actions
- User detail page with editable client information
- Document management with upload, preview, and delete confirmation flows
- Project gallery management with folder creation, rename, delete, and nested media views
- Media detail screens for photos and videos with edit/delete actions
- Responsive layouts across dashboard and detail pages
- Next.js App Router structure with localized dashboard and auth layouts

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Ant Design
- Redux Toolkit and RTK Query
- Tailwind CSS 4
- Zod
- Recharts
- redux-persist

## Project Structure

- `src/app/(auth)` - authentication layout and flows
- `src/app/(main)` - public/auth-related pages
- `src/app/(dashboard)` - dashboard layout and admin routes
- `src/components/dashboard` - dashboard feature components
- `src/components/ui` - shared UI primitives
- `src/config` - theme configuration
- `src/lib` - helpers, schemas, and cookies
- `src/redux` - store, API slices, and hooks
- `src/utils` - utility helpers

## Current Dashboard Scope

### User Management

- User list page with search and status filtering
- Status badges for `ACTIVE` and `BLOCKED`
- Conditional action buttons for block/unblock behavior
- Dynamic user detail page at `/admin/user/[id]`
- Edit client info modal

### Documents

- Documents tab with a dedicated component
- Upload document modal with title and file input
- Delete confirmation modal using the dark modal style
- Document detail route at `/admin/user/[id]/document/[docId]`

### Project Gallery

- Folder-based gallery view
- Create folder modal with folder name input
- Rename and delete folder actions
- Folder detail route at `/admin/user/[id]/gallery/[folderId]`
- Nested photo/video media views
- Media detail modal with edit and delete actions

### Other Dashboard Areas

- Overview
- Collectors
- Districts
- Petitions
- Submissions
- Validation reports
- Settings

## Local Development

### Prerequisites

- Node.js 20 or newer
- npm

### Install

```bash
npm install
```

### Run the app

```bash
npm run dev
```

The development server runs on `http://localhost:3010`.

### Build for production

```bash
npm run build
```

### Start production server

```bash
npm run start
```

### Lint

```bash
npm run lint
```

## Notes

- The dashboard uses a dark visual system by default.
- Several gallery and document flows are currently client-side driven and can be connected to an API later.
- Route pages are built with the Next.js App Router and nested layouts.

## License

Proprietary software for internal or client use.
