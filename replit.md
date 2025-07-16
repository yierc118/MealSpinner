# Meal Spinner Application

## Overview

This is a full-stack meal recipe application built as a "meal spinner" - a tool that helps users discover recipes based on ingredient selection. The application allows users to select ingredients from different categories (protein, vegetables, carbs) and generates personalized meal recommendations based on their preferences.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Radix UI components with shadcn/ui component library
- **Styling**: Tailwind CSS with custom color palette inspired by Monument Valley aesthetics
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth transitions and interactions

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Authentication**: Replit Auth with Passport.js and OpenID Connect
- **Session Management**: PostgreSQL-backed sessions with connect-pg-simple
- **Storage Layer**: Database-backed storage with complete CRUD operations
- **API Design**: RESTful API with JSON responses and authentication middleware

### Key Design Decisions

**Frontend Technology Stack**:
- Chose React with TypeScript for type safety and component reusability
- Selected Vite over Create React App for faster development experience and better build optimization
- Implemented Radix UI for accessible, unstyled components with custom styling
- Used TanStack Query for efficient data fetching, caching, and synchronization with the server

**Backend Technology Stack**:
- Express.js chosen for its simplicity and extensive middleware ecosystem
- Drizzle ORM selected over Prisma for better TypeScript integration and SQL-like syntax
- Implemented repository pattern with storage interface for easy database switching
- Used Neon Database for serverless PostgreSQL without infrastructure management

**UI/UX Design**:
- Monument Valley-inspired color palette for aesthetic appeal
- Responsive design with mobile-first approach
- Slot machine interface for ingredient selection to gamify the experience
- Card-based layout for recipe display with rich media support

## Key Components

### Frontend Components
1. **SlotMachine**: Interactive ingredient selection component with locking mechanism
2. **RecipeCard**: Displays recipe information with images, nutritional data, and cooking instructions
3. **Navigation**: Responsive navigation with mobile sheet menu
4. **UI Components**: Comprehensive set of reusable components from shadcn/ui

### Backend Components
1. **Storage Interface**: Abstract storage layer supporting multiple implementations
2. **Routes**: RESTful API endpoints for ingredients, recipes, and user profiles
3. **Database Schema**: Structured data models for users, ingredients, recipes, and profiles
4. **Middleware**: Request logging, error handling, and static file serving

### Data Models
- **Users**: User accounts with nutrition preferences and dietary restrictions
- **Ingredients**: Categorized ingredients with nutritional information
- **Recipes**: Complete recipe data with ingredients, instructions, and nutritional facts
- **UserProfiles**: User-specific preferences and macro goals

## Data Flow

1. **Client Request**: User interacts with slot machine to select ingredients
2. **API Call**: Frontend queries `/api/recipes/search` with selected ingredients
3. **Database Query**: Backend searches recipes matching ingredient combination
4. **Response**: Server returns matching recipes with full nutritional data
5. **UI Update**: Frontend displays recipe card with animations and loading states
6. **State Management**: TanStack Query caches results and manages loading states

### Profile Management Flow
1. User accesses profile page to set nutrition preferences
2. Frontend loads current profile via `/api/profile`
3. User updates dietary restrictions, macro goals, or nutrition style
4. Changes are persisted via PUT request to `/api/profile`
5. Updated preferences influence future recipe recommendations

## External Dependencies

### Frontend Dependencies
- **@radix-ui/react-***: Accessible UI primitives
- **@tanstack/react-query**: Server state management
- **framer-motion**: Animation library
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Lightweight routing library

### Backend Dependencies
- **drizzle-orm**: TypeScript ORM for PostgreSQL
- **@neondatabase/serverless**: Neon Database client
- **express**: Web application framework
- **zod**: Schema validation library

### Build Dependencies
- **vite**: Build tool and development server
- **typescript**: Type checking and compilation
- **esbuild**: Fast JavaScript bundler for production

## Deployment Strategy

### Development Setup
- Vite development server with HMR for frontend
- tsx for TypeScript execution in development
- Concurrent development server setup with API proxy

### Production Build
- Vite builds optimized client bundle to `dist/public`
- esbuild compiles server code to `dist/index.js`
- Single production server serves both API and static files
- Database migrations handled via Drizzle Kit

### Environment Configuration
- Database URL configuration via environment variables
- Separate development and production database instances
- Replit-specific optimizations for cloud deployment

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

- July 16, 2025: **PHASE 3 COMPLETE** - Successfully implemented full user authentication using Replit Auth
- July 16, 2025: Added PostgreSQL session storage with proper authentication middleware and protected routes
- July 16, 2025: Created beautiful landing page with Monument Valley aesthetics for unauthenticated users
- July 16, 2025: Fixed favorites functionality database schema issues with BIGINT support for timestamp-based IDs
- July 16, 2025: Updated navigation to show user profile information and logout functionality
- July 16, 2025: Implemented complete authentication flow: landing → Replit Auth → authenticated app experience
- July 16, 2025: Fixed Tofu ingredient emoji from meat icon to appropriate white square representing tofu's appearance
- July 16, 2025: **PHASE 2 COMPLETE** - Successfully migrated entire application from localStorage to PostgreSQL database
- July 16, 2025: Fixed critical save button bug where new recipes incorrectly showed "Saved!" due to duplicate IDs
- July 16, 2025: Implemented unique recipe ID generation using timestamps to prevent ID conflicts
- July 16, 2025: Updated ingredient store to use database APIs with proper loading states and error handling
- July 16, 2025: Created database-backed favorites store with full CRUD operations (add, remove, check status)
- July 16, 2025: Modified all frontend components to integrate with PostgreSQL backend while maintaining functionality
- July 16, 2025: Enhanced recipe card to sync with database favorites and show correct save states
- July 16, 2025: Updated favorites page to display recipes from database with loading states and error handling
- July 16, 2025: Completely redesigned recipe image system with Unsplash API integration
- July 16, 2025: Created new professional default recipe image with cooking theme and app-consistent coral gradients
- July 16, 2025: Added image URL validation system to ensure all displayed images are accessible
- July 16, 2025: Implemented multi-tier fallback strategy for food images (recipe title → protein → generic terms → default)
- July 16, 2025: Replaced unreliable image extraction system with curated Unsplash food photography
- July 16, 2025: Enhanced recipe source display with clickable buttons that open original links in new tabs
- July 16, 2025: Updated recipe schema to support structured source objects with labels and URLs
- July 16, 2025: Replaced bookmark icons with star icons in save button for consistency with favorites tab
- July 16, 2025: Implemented persistent spinner state across page navigation using Zustand store with localStorage
- July 16, 2025: Fixed shuffle recipe functionality with proper recipe state management and refetch integration
- July 16, 2025: Enhanced state persistence to maintain ingredient selections and current recipe when navigating between pages
- July 16, 2025: Implemented OpenAI integration for automatic ingredient data generation
- July 16, 2025: Added AI-powered nutritional data generation (emoji, nutrients, calories, macros) 
- July 16, 2025: Enhanced ingredient manager with visual indicators for AI-generated ingredients
- July 16, 2025: Created ingredient store using Zustand with persistent local storage
- July 16, 2025: Added realistic slot machine reel animation with staggered stopping effects
- January 8, 2025: Created custom Monument Valley-style logo icon combining spinning elements with food items in soft pastel colors
- January 8, 2025: Added bottom tab bar with Spinner and Favorite tabs for main navigation  
- January 8, 2025: Created Favorites page showing saved recipes with placeholder content
- January 8, 2025: Updated app layout to support tab-based navigation between main views
- January 8, 2025: Added proper bottom padding to prevent content from being hidden behind tab bar

## Changelog

Changelog:
- July 04, 2025. Initial setup
- January 8, 2025. Navigation and profile page updates