# Dayflow

A responsive HRMS built with Next.js, TypeScript, Tailwind CSS, Supabase, and lucide-react.

## Development

1. Install dependencies with `npm install`.
2. Create a Supabase project and run `supabase/migrations/20260822000000_dayflow_core.sql` in its SQL editor.
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and publishable key. Legacy projects using an anon key can set `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead.
4. Start the app with `npm run dev`.

The migration creates the Dayflow schema, authentication profile trigger, attendance RPCs, indexes, and row-level security policies. Employee and admin routes are role-protected on the server.
