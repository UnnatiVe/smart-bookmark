# Smart Bookmark App

This is a Smart Bookmark application built with Next.js, Supabase, and Tailwind CSS. It allows users to sign in with Google OAuth, add and manage their private bookmarks, and see real-time updates to their bookmark list.

## Features

*   **Google OAuth Authentication:** Secure user authentication powered by Supabase and Google.
*   **Private Bookmarks:** Each user's bookmarks are completely private and inaccessible to other users.
*   **Add Bookmarks:** Easily add new bookmarks with a title and URL.
*   **Delete Bookmarks:** Remove unwanted bookmarks from your list.
*   **Real-time Updates:** Bookmark list updates instantly across all open tabs/devices without page refreshes, thanks to Supabase Realtime.
*   **Modern UI:** Styled with Tailwind CSS for a clean and responsive user experience.
*   **Vercel Deployment:** Ready for seamless deployment on Vercel.

## Tech Stack

*   **Framework:** Next.js (App Router, TypeScript)
*   **Authentication & Database:** Supabase (PostgreSQL, Authentication, Realtime)
*   **Styling:** Tailwind CSS
*   **Deployment:** Vercel

## Getting Started

Follow these steps to set up and run the project locally.

### Prerequisites

*   Node.js (v18 or later)
*   npm or Yarn
*   A Supabase project (with PostgreSQL database, Authentication, and Realtime enabled)
*   A Google Cloud Project for OAuth credentials

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
cd smart-bookmark-app
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Variables

Create a `.env.local` file in the root of your project and add the following:

```env
NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_PROJECT_URL"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
GOOGLE_CLIENT_ID="YOUR_GOOGLE_CLIENT_ID"
GOOGLE_CLIENT_SECRET="YOUR_GOOGLE_CLIENT_SECRET"
NEXT_PUBLIC_VERCEL_URL="http://localhost:3000" # Use your local URL for development
```

**How to get these values:**

*   **`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`**:
    *   Go to your Supabase project dashboard.
    *   Navigate to "Project Settings" (gear icon) > "API".
    *   You will find "Project URL" and "anon public" key under "API".
*   **`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`**:
    *   Obtained from the Google Cloud Console when you create OAuth 2.0 Client IDs.
    *   Refer to the `SUPABASE_GOOGLE_OAUTH_SETUP.md` file for detailed instructions.

### 4. Supabase Database Setup

You need to set up your `bookmarks` table, enable Row Level Security (RLS), and create RLS policies in your Supabase project.

1.  Go to your Supabase project dashboard.
2.  Navigate to "SQL Editor" (the SQL icon).
3.  Execute the following SQL statements:

```sql
-- Create bookmarks table
CREATE TABLE public.bookmarks (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL,
  url text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT bookmarks_pkey PRIMARY KEY (id),
  CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES auth.users (id) ON DELETE CASCADE
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Create RLS Policy for SELECT (users can only view their own bookmarks)
CREATE POLICY "Users can view their own bookmarks" ON public.bookmarks
  FOR SELECT USING (auth.uid() = user_id);

-- Create RLS Policy for INSERT (users can only add bookmarks for themselves)
CREATE POLICY "Users can add their own bookmarks" ON public.bookmarks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS Policy for DELETE (users can only delete their own bookmarks)
CREATE POLICY "Users can delete their own bookmarks" ON public.bookmarks
  FOR DELETE USING (auth.uid() = user_id);

-- Enable Realtime for the bookmarks table
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookmarks;
```

### 5. Supabase Google OAuth Configuration

You must configure Google OAuth in your Supabase project and Google Cloud Console.
Refer to the `SUPABASE_GOOGLE_OAUTH_SETUP.md` file for detailed, step-by-step instructions.
Make sure to add `http://localhost:3000/auth/callback` as an authorized redirect URI in both Google Cloud Console and Supabase.

### 6. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should be redirected to the login page.

## Deployment

This project is configured for deployment on Vercel.

### 1. Push to GitHub

Ensure your project is pushed to a public GitHub repository. If you haven't already:

```bash
git add .
git commit -m "Initial commit: Ready for Vercel deployment"
# Set your remote origin and push
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

### 2. Connect to Vercel

Refer to the `VERCEL_DEPLOYMENT_GUIDE.md` file for detailed, step-by-step instructions on connecting your GitHub repository to Vercel and configuring environment variables.

**Important Vercel Environment Variables:**

You will need to add the following environment variables in your Vercel project settings:

*   `NEXT_PUBLIC_SUPABASE_URL`
*   `NEXT_PUBLIC_SUPABASE_ANON_KEY`
*   `GOOGLE_CLIENT_ID`
*   `GOOGLE_CLIENT_SECRET`
*   `NEXT_PUBLIC_VERCEL_URL`: After your first deployment, copy the live URL provided by Vercel (e.g., `https://smart-bookmark-app-yourname.vercel.app`) and update this environment variable.

### 3. Update Google OAuth Redirect URIs

Once your Vercel app is deployed and you have its live URL (e.g., `https://smart-bookmark-app-yourname.vercel.app`), you MUST update the authorized redirect URIs in:

*   **Google Cloud Console:** Add `https://smart-bookmark-app-yourname.vercel.app/auth/callback` to your OAuth 2.0 Client ID settings.
*   **Supabase Dashboard:** Add `https://smart-bookmark-app-yourname.vercel.app/auth/callback` to your "Authentication" > "Providers" > "Redirect URLs" list.

## Common Problems and Troubleshooting

### Supabase Issues

*   **"Row Level Security is enabled" / Permission Denied:**
    *   Ensure you have enabled RLS on your `bookmarks` table.
    *   Verify that your RLS policies for `SELECT`, `INSERT`, and `DELETE` are correctly defined and use `auth.uid() = user_id`.
    *   Make sure the `user_id` column in your `bookmarks` table is correctly populated with `auth.uid()` during insertion.
*   **Realtime not working:**
    *   Confirm that Realtime is enabled for the `public.bookmarks` table (check "Database" -> "Publications" in Supabase dashboard, `supabase_realtime` should list `bookmarks`).
    *   Ensure your `supabase_realtime` publication was updated with `ALTER PUBLICATION supabase_realtime ADD TABLE public.bookmarks;`.
    *   Check your browser's developer console for any WebSocket connection errors.
*   **Supabase Client/Server Mismatch:**
    *   Ensure you are using `createBrowserClient` for client-side code (`"use client"`) and `createServerClient` for server-side code (API routes, server components) via `@supabase/ssr`. Avoid `createClientComponentClient` if using `@supabase/ssr` for server-side.

### Next.js Issues

*   **`cookies().set()` error in Server Components/Route Handlers:**
    *   This usually means you're trying to modify cookies outside of a Server Component or Route Handler. The `src/lib/supabase/server.ts` file handles this correctly. If you encounter it elsewhere, ensure you're in the correct context.
*   **Redirect loops:**
    *   Check your `middleware.ts` for incorrect redirect logic (e.g., always redirecting authenticated users to `/login` or unauthenticated users to `/`).
    *   Verify that your Vercel environment variables, especially `NEXT_PUBLIC_VERCEL_URL`, are correctly set.
*   **Environment variables not loading:**
    *   For `NEXT_PUBLIC_` prefixed variables, they are exposed to the browser. Other variables are server-side only.
    *   Ensure `.env.local` is in the root and correctly formatted.
    *   On Vercel, ensure you've added all necessary environment variables in the project settings.

### Google OAuth Issues

*   **"Error: invalid_request" or "redirect_uri_mismatch"**:
    *   This is the most common OAuth error.
    *   Double-check that the "Authorized redirect URIs" in your Google Cloud Console OAuth Client ID settings exactly match the redirect URIs configured in Supabase and the `redirectTo` option in your `signInWithOAuth` call.
    *   Ensure `http://localhost:3000/auth/callback` is present for local development and `https://your-vercel-domain.vercel.app/auth/callback` is present for production.
    *   Also, ensure `https://your-supabase-project-ref.supabase.co/auth/v1/callback` is present.
*   **No consent screen, or app not verified:**
    *   Make sure your OAuth consent screen is configured, and if in production, set its publishing status to "In production". During development, ensure your Google account is added as a "Test user".
*   **Incorrect `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET`**:
    *   Verify these values in your `.env.local` and Supabase Auth Providers settings against what you obtained from Google Cloud Console.

If you encounter any issues, consult the browser's developer console, your Next.js terminal logs, and the Supabase logs for more detailed error messages.
