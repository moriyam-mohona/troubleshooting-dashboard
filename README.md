# Troubleshooting - Super Admin Dashboard

A modern, high-performance, dark/light-themed **Super Admin Management Dashboard** for the **Troubleshooting** platform. Built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, **Ant Design 6**, **Tailwind CSS 4**, and **Redux Toolkit (RTK Query)**.

This dashboard provides administrators with complete control over categories, interactive troubleshooting decision trees, user support query inboxes, user directory management, and system analytics.

---

## 🌟 Key Features

### 📊 1. Overview & Analytics (`/admin/overview`)

- **Metric Summary Cards**: Real-time stats for Total Categories, Subcategories, User Queries, and Total Users with month-over-month and week-over-week trends.
- **Category Usage Stats**: Visual distribution of the most frequently queried troubleshooting categories (`CategoriesThisWeek`).
- **Recent Activities Log**: Infinite-scroll / paginated stream tracking latest support queries and subcategory updates (`RecentActivity`).
- **Recently Joined Users**: Overview table showcasing new user sign-ups with quick user detail inspection (`RecentJoined`).

### 🌲 2. Category & Interactive Decision Tree Management (`/admin/category`)

- **Category & Subcategory Hierarchy**: Interactive sidebar allowing administrators to create, update, search, and delete main categories and nested subcategories.
- **Interactive Decision Tree Builder**:
  - Visual builder for constructing dynamic troubleshooting decision trees for subcategories.
  - Multi-level binary (Yes / No) branching question nodes.
  - Custom Diagnosis outcomes with detailed breakdown ("What's Happening" and "Recommended Fix").
  - Draft vs. Published status toggle per decision tree with live cache synchronization.

### 📥 3. Support Question Inbox (`/admin/questions`)

- **User Query Inbox**: Filterable and searchable list of user-submitted diagnostic questions.
- **Status Tracking**: Visual indicators for `PENDING` and `ANSWERED` user queries.
- **Media Support**: Full-screen preview modal for user-attached diagnostic images.
- **Interactive Admin Reply**: Direct response drawer allowing admins to answer user inquiries, immediately updating query status.

### 👥 4. User Directory & Account Controls (`/admin/users`)

- **User Management Table**: Debounced real-time search, status filtering (`ACTIVE` / `BLOCKED`), and pagination.
- **User Details Modal**: Deep-dive user profile viewer displaying email verification state, user role, joined date, and last login timestamp.
- **Account Status Controls**: One-click Block / Unblock action toggles with instant RTK Query cache invalidation.

### ⚙️ 5. Security & Profile Settings (`/admin/settings`)

- **Security Portal**: Account security management with password change forms powered by Zod schema validation.
- **Role Enforcement**: Protected routes restricted exclusively to accounts with `SUPER_ADMIN` authority.

---

## 🚀 Tech Stack & Libraries

| Layer                 | Technology                                                                                                    |
| :-------------------- | :------------------------------------------------------------------------------------------------------------ |
| **Framework**         | [Next.js 16](https://nextjs.org/) (App Router, Turbopack)                                                     |
| **UI Library**        | [React 19](https://react.dev/)                                                                                |
| **Language**          | [TypeScript](https://www.typescriptlang.org/)                                                                 |
| **Design System**     | [Ant Design 6](https://ant.design/) & [Tailwind CSS 4](https://tailwindcss.com/)                              |
| **State Management**  | [Redux Toolkit](https://redux-toolkit.js.org/) & [RTK Query](https://redux-toolkit.js.org/rtk-query/overview) |
| **State Persistence** | [redux-persist](https://github.com/rt2zz/redux-persist)                                                       |
| **Icons & Media**     | `@ant-design/icons`, `react-icons` (Lu, Md, Tb)                                                               |
| **Validation**        | [Zod](https://zod.dev/)                                                                                       |
| **Alerts & Modals**   | [SweetAlert2](https://sweetalert2.github.io/)                                                                 |
| **Real-time & HTTP**  | `socket.io-client`, `axios`                                                                                   |

---

## 📂 Project Architecture

```
troubleshooting-dashboard/
├── public/                     # Static assets (logo, favicon)
├── src/
│   ├── app/                    # Next.js App Router Structure
│   │   ├── (auth)/             # Authentication Layout (Login)
│   │   ├── (dashboard)/        # Protected Super Admin Dashboard Layout & Pages
│   │   │   ├── admin/
│   │   │   │   ├── category/   # Category & Decision Tree Builder page
│   │   │   │   ├── overview/   # Analytics & Dashboard Overview page
│   │   │   │   ├── questions/  # Question Inbox page
│   │   │   │   ├── settings/   # Security Settings page
│   │   │   │   └── users/      # User Directory page
│   │   │   └── components/     # Topbar & Sidebar layout components
│   │   └── (main)/             # Password Reset & Email Verification flows
│   ├── components/             # Reusable UI & Feature Components
│   │   ├── auth/               # LoginForm, VerifyCodeForm, SetPasswordForm
│   │   ├── dashboard/          # Feature components (Category, Overview, Questions, Settings, Users)
│   │   ├── providers/          # AntdProvider & theme wrappers
│   │   └── ui/                 # Reusable primitives (AuthMedia, Input)
│   ├── config/                 # Theme tokens & Ant Design styling overrides (antdTheme.ts)
│   ├── hooks/                  # Custom hooks (useDebounce, useRefreshTokenExpirationMonitor)
│   ├── lib/                    # Helpers, Zod schemas, token decoding, cookie client, socket config
│   ├── redux/                  # Centralized Redux Store & RTK Query Slices
│   │   ├── api/                # baseApi setup with refresh token interceptor
│   │   ├── features/           # API slices (adminApi, authApi, categoriesApi, decisionTreeApi, userQuestionApi)
│   │   └── store.ts            # Configured Redux Store & Redux Persist setup
│   └── utils/                  # Environment config, error formatters, URL query builders
├── .env.local                  # Environment variables
├── next.config.ts              # Next.js configuration
├── package.json                # Project dependencies & scripts
└── tsconfig.json               # TypeScript configuration
```

---

## 🔒 Authentication & API Integration

- **Base API**: Centralized RTK Query slice (`baseApi.ts`) targeting the REST API backend (`NEXT_PUBLIC_API_URL`).
- **Bearer Token Authorization**: Automatically attaches the access token stored in Redux to request headers.
- **Automatic Token Refresh**: Built-in `baseQueryWithRefreshToken` interceptor catches `401 Unauthorized` responses, automatically calls `/auth/refresh-token`, updates the access token, and retries the original request seamlessly.
- **Session Expiration Guard**: Automatically triggers SweetAlert notifications when session refresh fails and monitors refresh token expiration via `useRefreshTokenExpirationMonitor`.
- **Role Protection**: `DashboardLayout` decodes JWT claims to restrict access strictly to `SUPER_ADMIN` users, redirecting unauthorized traffic to `/`.

---

## 🛠️ Environment Configuration

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=https://troubleshooting-backend.smtsigma.com/api/v1
```

---

## 💻 Getting Started

### Prerequisites

- **Node.js**: `v20.x` or higher
- **Package Manager**: `npm`

### Installation

```bash
# Clone the repository
git clone https://github.com/moriyam-mohona/troubleshooting-dashboard.git

# Navigate to the directory
cd troubleshooting-dashboard

# Install dependencies
npm install
```

### Running Locally

```bash
# Start Next.js development server with Turbopack on port 3010
npm run dev
```

The application will be accessible at `http://localhost:3010`.

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm run start
```

### Code Quality & Linting

```bash
npm run lint
```

---

## 📄 License

Proprietary software developed for internal and client administration use. All rights reserved.
