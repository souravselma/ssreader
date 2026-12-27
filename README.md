# SS Reader — Class 9 Educational Portal

A complete Class 9 learning platform built with **React, TypeScript, Tailwind CSS, Vite, and Supabase** (PostgreSQL, Auth, Private Storage, RPCs, and Edge Functions).

## Features
- **Subjects & Chapters:** Organized Class 9 subjects and chapter summaries.
- **Study Resources:** Filterable PDFs, PPTs, notes, worksheets, and diagrams stored in a private Supabase Storage bucket and served via short-lived signed URLs (`get-resource-url` Edge Function) with download tracking.
- **Interactive MCQ Quizzes:** Timed quizzes with server-side grading (`submit_quiz_attempt` RPC) and instant answer review with explanations.
- **Student Authentication:** Registration, login, email verification, and password reset.
- **Admin Dashboard:** Protected by server-side RLS (`is_admin()`). Manage subjects, chapters, file uploads, quizzes & questions, announcements, contact messages, user roles (`admin-manage-users` Edge Function), and site settings.

## Environment Variables
Create a `.env` file based on `.env.example`:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

## Development & Build
```bash
npm install
npm run dev
npm run build
```
