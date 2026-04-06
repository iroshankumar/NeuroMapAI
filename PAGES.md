# Application Pages & Routing Structure

This document outlines the routing structure of the AI/ML Full-Stack Revision Platform. The application is built using the **Next.js App Router** (Next.js 14/15) inside the `src/app` directory.

---

## 🌍 Public Routes (User-Facing)

### 1. Landing Page (`/`)
- **File Structure**: `src/app/page.tsx`
- **Purpose**: The front door of the application. Features a modern Hero Section, calls to action, and quick cards displaying highlighted categories (e.g., Deep Learning, MLOps).
- **Key Actions**: Routes users into the `/topics` library to begin their revision session.

### 2. Topics Library (`/topics`)
- **File Structure**: `src/app/topics/page.tsx`
- **Purpose**: The gateway to the visual mind maps. It fetches all available `Topic` maps from the Prisma database and displays them as interactive cards showing the number of concepts inside each map.
- **Key Actions**: Clicking a topic navigates to its dynamic visualizer map.

### 3. Interactive Visualizer (`/topics/[id]`)
- **File Structure**: `src/app/topics/[id]/page.tsx` & `client.tsx`
- **Purpose**: The core learning environment. This route dynamically loads the entire nested node tree for a specific topic ID using **React Flow**.
- **Important Components**:
  - `TopicVisualizer`: Renders the left-to-right panning DAG (Directed Acyclic Graph).
  - `SidePanel`: An animated slide-out panel that displays deep concept notes (Definitions, Formulas, Use Cases, Pros/Cons).
  - **AI Assistant**: Includes dynamic "Explain Like I'm 5" and "Generate Interview Questions" tools within the panel.

---

## 🔒 Admin Routes (Content Management)

### 4. Admin Dashboard (`/admin`)
- **File Structure**: `src/app/admin/page.tsx`
- **Purpose**: High-level administrative view for managing topics.
- **Key Actions**:
  - Contains the **"Create Topic"** dialog to initialize new mind-maps.
  - Delete entire topics via the `deleteTopic` Server Action.
  - Route into specific Topic editors via "Manage Nodes".

### 5. Admin Node Editor (`/admin/topics/[id]`)
- **File Structure**: `src/app/admin/topics/[id]/page.tsx` & `client.tsx`
- **Purpose**: The complex backend content editor where the actual syllabus is authored.
- **Key Actions**:
  - Features a **Recursive Left Sidebar** that visualizes parent-child hierarchies perfectly.
  - Allows the creation of **Root Nodes** (using "Clear Selection") and theoretically infinite **Child Nodes**.
  - Provides a deep text-editor interface to populate `definition`, `realWorldExample`, `prosCons`, `useCases`, and `keyFormulas`.
  - Triggers the simulated AI generation action for drafting content automatically.

---

## ⚙️ Background Services & Server Logic

### Server Actions
- **File Structure**: `src/app/actions.ts`
- **Purpose**: Next.js Server Actions that securely bridge the Client (React UI) directly with the SQLite Database (Prisma). Contains all the SQL logic (`createNode`, `deleteNode`, `generateContentForNode`).

### Prisma Database
- **File Structure**: `prisma/schema.prisma` & `prisma/seed.ts`
- **Purpose**: Contains the core model shapes mappings. `seed.ts` is a critical script that constructs the enormous nested ML/DL tree on database initialization.
