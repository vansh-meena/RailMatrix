# RailMatrix

Web frontend for the RailMatrix train ticket booking system (companion to the Java desktop app). Built with React, Vite, TypeScript and Tailwind CSS. All data lives in your existing Supabase project; the browser talks to Supabase directly — there is no custom backend.

## Environment variables

Create a `.env` file in the project root (copy `.env.example`) with:

```
VITE_SUPABASE_URL=https://YOUR-PROJECT-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Both values come from your Supabase dashboard → Project Settings → API. Only the public anon key is used; never put a service_role or secret key in this app.

## Run locally

```
npm install
npm run dev
```

Then open the printed local URL in your browser.

## Supabase dashboard settings to change before going live

1. **Authentication → URL Configuration**
   - Set **Site URL** to your production address (for example `https://your-domain.com`).
   - Add **Redirect URLs** for every address the app runs on, including `https://your-domain.com/auth/confirmed` and your local development URL (for example `http://localhost:5173/auth/confirmed`). The email-confirmation link is only allowed to redirect to URLs listed here.
2. **Authentication → Emails → SMTP settings**
   - The built-in email service is rate-limited and meant for testing only. Before going live, turn on custom SMTP and configure your own SMTP provider (host, port, username, password, sender address) so confirmation emails are delivered reliably to real users.

## Notes

- All writes go through the database functions `book_ticket` and `cancel_booking`; the browser never writes to tables directly.
- The final fare is always calculated by the database. Amounts shown in the UI (fare per passenger × count, refund preview tiers) are display-only estimates.
