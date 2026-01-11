# Event Management System - Frontend

A React application for managing events with category filtering and real-time validation.

## Steps to Run Locally

### Prerequisites
- Node.js (v20+ or v22+)
- Backend server running on `http://localhost:3000`

### Installation

```bash
npm install
npm run dev
```

Application runs at `http://localhost:5173`

## Focus Areas

- **Event CRUD Operations** - Create, read, update, delete with form validation
- **Category Management** - Multi-select filtering
- **Real-time Overlap Detection** - Debounced API calls to check time conflicts
- **Data Transformation** - Backend (snake_case) to frontend (camelCase) conversion
- **Server-side Pagination** - 10 events per page

## Trade-offs

1. **Direct API Functions** - Simplified over custom hooks for clarity
2. **Tailwind CSS** - Rapid development over custom CSS
3. **Inline Transformations** - Faster development, some code duplication

## Weaknesses & Improvements

**Current Issues:**
- Basic error handling
- Some `any` types in transformations
- Repeated transformation logic
- No caching (refetches after mutations)

**With More Time:**
- React Query for caching
- Centralized transformation service
- Comprehensive TypeScript types
- Unit/integration tests
- Better accessibility

## Time Spent

Approximately **6-8 hours**

## Libraries Used

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router DOM** - Routing
- **React Hook Form** - Form management
- **Axios** - HTTP client
- **Tailwind CSS v4** - Styling

## UI/UX Approach

- **Green color scheme** - Modern, action-oriented
- **Card-based layout** - Clear event separation
- **Loading states** - Visual feedback
- **Responsive design** - Mobile-first
- **Inline validation** - Immediate error feedback
- **Non-blocking warnings** - Overlap detection without blocking submission
