Here are the steps to push your project to a public GitHub repository, connect it to Vercel, and configure environment variables for deployment:

### Step 1: Initialize Git and Push to GitHub

1.  **Initialize Git Repository (if you haven't already):**
    ```bash
    git init
    ```
2.  **Add all files to the staging area:**
    ```bash
    git add .
    ```
3.  **Commit your changes:**
    ```bash
    git commit -m "Initial commit: Smart Bookmark App with Supabase and Next.js"
    ```
4.  **Create a new public repository on GitHub:**
    *   Go to [https://github.com/new](https://github.com/new).
    *   Choose a repository name (e.g., `smart-bookmark-app`).
    *   Make sure "Public" is selected.
    *   Do **NOT** initialize with a README, .gitignore, or license (you already have them).
    *   Click "Create repository".
5.  **Connect your local repository to GitHub:**
    *   After creating the repository, GitHub will provide you with commands to push an existing local repository. It will look something like this:
        ```bash
        git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
        git branch -M main
        git push -u origin main
        ```
    *   Replace `YOUR_GITHUB_USERNAME` and `YOUR_REPO_NAME` with your actual GitHub username and the repository name you just created.
    *   Execute these commands in your terminal.

### Step 2: Deploy to Vercel

1.  **Sign up/Log in to Vercel:**
    *   Go to [https://vercel.com/](https://vercel.com/) and sign in, preferably with your GitHub account.
2.  **Import Your Project:**
    *   On the Vercel dashboard, click "Add New..." > "Project".
    *   Select "Import Git Repository".
    *   Choose your GitHub repository (`smart-bookmark-app`).
    *   Click "Import".
3.  **Configure Project Settings:**
    *   **Root Directory:** If your project is in the root of your repository, leave this as is. If your Next.js project is in a subdirectory (e.g., `frontend`), specify that path.
    *   **Framework Preset:** Vercel should automatically detect "Next.js". If not, select it.
    *   **Build and Output Settings:** Usually, the defaults are fine for Next.js.
4.  **Add Environment Variables:** This is crucial.
    *   Under "Environment Variables", you need to add the variables from your `.env.local` file.
    *   **Variable Names and Values:**
        *   `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase Project URL (e.g., `https://abcdefghijk.supabase.co`)
        *   `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase Anon Key
        *   `GOOGLE_CLIENT_ID`: Your Google OAuth Client ID
        *   `GOOGLE_CLIENT_SECRET`: Your Google OAuth Client Secret
        *   `NEXT_PUBLIC_VERCEL_URL`: This will be your Vercel deployment's public URL. You won't know this until after the first deploy. For the initial deploy, you can leave it blank or put a placeholder like `https://temp.vercel.app`. **After the first successful deployment, copy the generated Vercel URL and update this environment variable in Vercel settings.**

        **Important Note for NEXT_PUBLIC_VERCEL_URL:**
        *   Vercel automatically sets `VERCEL_URL` (production URL) and `VERCEL_BRANCH_URL` (preview URL) during deployment.
        *   For `NEXT_PUBLIC_VERCEL_URL`, you can often omit it and use `VERCEL_URL` internally within your Next.js app, or directly use `process.env.NEXT_PUBLIC_VERCEL_URL` and ensure it's set correctly in Vercel. However, for a simple setup where you need `location.origin` in your OAuth redirect, explicitly setting `NEXT_PUBLIC_VERCEL_URL` is safer to ensure it's always the public domain.

        **Initial Deployment Strategy:**
        1.  Deploy **without** `NEXT_PUBLIC_VERCEL_URL` set yet.
        2.  Once deployed, copy the generated Vercel URL (e.g., `https://smart-bookmark-app-yourname.vercel.app`).
        3.  Go back to your Vercel project settings > "Environment Variables".
        4.  Add/Edit `NEXT_PUBLIC_VERCEL_URL` and set its value to your actual Vercel URL.
        5.  Trigger a re-deployment (either by pushing a small change or manually from the Vercel dashboard) to pick up the new environment variable.
        6.  **Crucially, add this exact Vercel URL (`https://smart-bookmark-app-yourname.vercel.app/auth/callback`) to your Supabase Auth Redirect URLs and Google Cloud Console Authorized Redirect URIs.**

5.  **Deploy:** Click "Deploy".
6.  **Monitor Deployment:** Vercel will build and deploy your project. You can monitor the progress in the deployment logs.
7.  **Check Live URL:** Once deployed, Vercel will provide you with a live URL. Make sure to visit it and test your application.

By following these steps, your Smart Bookmark App will be live on Vercel, connected to your GitHub repository, and correctly configured with your Supabase backend and Google OAuth.
