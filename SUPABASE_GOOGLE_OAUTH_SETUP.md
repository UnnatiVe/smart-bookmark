Here's a step-by-step guide to set up Google OAuth in your Supabase project:

### Step 1: Create a Google Cloud Project and OAuth Credentials

1.  **Go to Google Cloud Console:** Open your web browser and navigate to [https://console.cloud.google.com/](https://console.cloud.google.com/).
2.  **Create a New Project:**
    *   Click on the project selector dropdown at the top.
    *   Click "New Project".
    *   Give your project a name (e.g., "Smart Bookmark App") and click "Create".
3.  **Enable the Google People API:**
    *   In the search bar at the top, type "People API" and select it.
    *   Click "Enable". (This is often required for Google OAuth to function correctly, though it might not be explicitly used by Supabase for basic authentication).
4.  **Configure OAuth Consent Screen:**
    *   In the left navigation menu, go to "APIs & Services" > "OAuth consent screen".
    *   Choose "External" for User Type and click "Create".
    *   **App Information:**
        *   **App name:** "Smart Bookmark App" (or your preferred name)
        *   **User support email:** Your email address
        *   **App logo:** (Optional) Upload an app logo.
        *   **App domain:**
            *   **Application home page:** `https://your-vercel-domain.vercel.app` (replace with your Vercel URL once deployed, for local development you can use `http://localhost:3000`)
            *   **Application privacy policy link:** (Optional, but recommended for production)
            *   **Application terms of service link:** (Optional)
        *   **Authorized domains:** Add `supabase.co`, `localhost` (and your Vercel domain once known, e.g., `your-vercel-domain.vercel.app`).
        *   **Developer contact information:** Your email address
    *   Click "Save and Continue".
    *   **Scopes:** (You can skip this for basic Supabase OAuth, Supabase handles the necessary scopes.) Click "Save and Continue".
    *   **Test Users:** Add your Google account(s) as test users. This is crucial during development.
    *   Click "Save and Continue".
    *   **Summary:** Review your settings. Click "Back to Dashboard".
    *   **Publishing status:** Change "Testing" to "In production" once you are ready for a public launch.
5.  **Create Credentials (OAuth Client ID):**
    *   In the left navigation menu, go to "APIs & Services" > "Credentials".
    *   Click "+ CREATE CREDENTIALS" > "OAuth client ID".
    *   **Application type:** Select "Web application".
    *   **Name:** "Smart Bookmark Web Client" (or a descriptive name).
    *   **Authorized JavaScript origins:**
        *   `http://localhost:3000` (for local development)
        *   `https://your-supabase-project-ref.supabase.co` (You can find your Supabase project URL under Project Settings -> API)
        *   `https://your-vercel-domain.vercel.app` (your Vercel deployment URL once you have it)
    *   **Authorized redirect URIs:**
        *   `http://localhost:3000/auth/callback` (for local development)
        *   `https://your-supabase-project-ref.supabase.co/auth/v1/callback`
        *   `https://your-vercel-domain.vercel.app/auth/callback` (your Vercel deployment URL once you have it)
        *   **Important:** The Supabase redirect URI is crucial. Ensure it's correctly formatted with `/auth/v1/callback` at the end of your Supabase URL.
    *   Click "Create".
    *   A modal will appear showing your **Client ID** and **Client Secret**. **Copy these values immediately!** You'll need them for your `.env.local` file and Supabase settings.

### Step 2: Configure Supabase Authentication

1.  **Go to Supabase Dashboard:** Open your Supabase project dashboard.
2.  **Navigate to Authentication Settings:** In the left sidebar, click on "Authentication" (the shield icon).
3.  **Go to Providers:** Click on "Providers" in the Authentication menu.
4.  **Enable Google Provider:**
    *   Find "Google" in the list of providers and toggle it on.
    *   Paste your **Google Client ID** into the "Client ID" field.
    *   Paste your **Google Client Secret** into the "Client Secret" field.
    *   **Authorization URL and Token URL:** Leave these as default unless you have a custom setup.
    *   Click "Save".
5.  **Add Redirect URLs (if not already done during OAuth setup):**
    *   While still in "Authentication" > "Providers", scroll down to "Redirect URLs".
    *   Add your local development redirect URL: `http://localhost:3000/auth/callback`
    *   Add your Vercel deployment redirect URL: `https://your-vercel-domain.vercel.app/auth/callback` (This is the URL of your Next.js app, not the Supabase callback URL. The `src/app/auth/callback/route.ts` handles this.)
    *   The `https://your-supabase-project-ref.supabase.co/auth/v1/callback` is handled internally by Supabase and should already be allowed from the Google Cloud Console setup.

### Step 3: Update your `.env.local`

1.  Open your `.env.local` file in your project.
2.  Update `GOOGLE_CLIENT_ID` with the Client ID you got from Google.
3.  Update `GOOGLE_CLIENT_SECRET` with the Client Secret you got from Google.
    
    ```
    NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_PROJECT_URL"
    NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
    GOOGLE_CLIENT_ID="YOUR_GOOGLE_CLIENT_ID"       <-- Update this
    GOOGLE_CLIENT_SECRET="YOUR_GOOGLE_CLIENT_SECRET" <-- Update this
    NEXT_PUBLIC_VERCEL_URL="YOUR_VERCEL_DEPLOYMENT_URL"
    ```

You've successfully configured Google OAuth for your Supabase project!
