# Atten-Dance

## Database and deployment

- Run `npm run db:generate` before every push, even for changes that do not touch the database. The agent preparing the push owns this step.
- For schema changes, review and commit the generated SQL, snapshots, and journal under `migrations/` with the application changes. Leave previously applied migrations intact. The old `drizzle/` directory is ignored.
- Vercel applies pending migrations to Supabase during the production build and blocks deployment on failure. Keep migrations compatible with the live application while the new build is running.
