# Plataforma de Cursos

## Current State
New project with no existing code.

## Requested Changes (Diff)

### Add
- Landing page with hero, featured courses, testimonials, and CTA
- Course catalog with category filtering, search, and course cards (title, description, price, instructor)
- Individual course pages with modules/lessons list, enrollment CTA, and course details
- Admin panel (role-restricted) to create/edit/delete courses, lessons/modules, and set pricing
- Student dashboard showing enrolled courses, progress per course, and recently accessed lessons
- Authorization system with two roles: admin and student
- Stripe payment integration for per-course purchases
- Sample seed data: 4 courses across 3 categories, each with 3–5 modules and 3–5 lessons per module

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Select `authorization` and `stripe` Caffeine components
2. Generate Motoko backend with:
   - Course entity: id, title, description, category, price, imageUrl, instructorName, published
   - Lesson entity: id, courseId, moduleId, title, content, videoUrl, order
   - Module entity: id, courseId, title, order
   - Enrollment entity: userId, courseId, enrolledAt, stripePaymentId
   - Progress entity: userId, lessonId, completedAt
   - Admin CRUD for courses, modules, lessons
   - Public queries for published courses and catalog
   - Student enrollment and progress tracking APIs
   - Seed function to populate sample data
3. Build frontend:
   - React Router with routes: /, /courses, /courses/:id, /courses/:id/learn, /dashboard, /admin
   - Landing page: hero banner, featured courses grid, category highlights, CTA
   - Catalog page: search + category filter, course cards with price
   - Course detail page: overview, modules/lessons list, enroll/buy button via Stripe
   - Lesson player page: lesson content, video embed, next/prev navigation, mark complete
   - Student dashboard: enrolled courses, progress bars, recent activity
   - Admin panel: tabs for courses/modules/lessons, CRUD forms, publish toggle
