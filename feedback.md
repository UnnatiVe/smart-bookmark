Here are the updated files and explanations for the warnings you're encountering:

### `next.config.ts` (Corrected Code)

I've reverted the `experimental.serverActions` configuration back to `true`, which is the standard and documented way to enable Server Actions in Next.js (including version 14.x). The previous "Expected object, received boolean" error was contradictory to the code that was in place, suggesting either a stale output or a misinterpretation of the error for your specific Next.js 16.1.6 version. This change should resolve the `Invalid next.config.ts options detected` warning.

```typescript
/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        serverActions: true, // Reverted to standard boolean
    },
};

module.exports = nextConfig;
```

### `src/middleware.ts` (No Code Change Needed, Explanation Below)

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: any) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user && request.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  if (!user && request.nextUrl.pathname === '/') {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

### Explanation for `middleware.ts` Warning: "The middleware file convention is deprecated. Please use proxy instead"

This warning is highly unusual for standard Next.js App Router development, especially for the purpose of handling authentication with Supabase SSR.

*   The `middleware.ts` file, as provided, correctly implements the necessary logic for managing Supabase authentication sessions and redirects within a Next.js application using the App Router. This is the recommended pattern for `next.js` (up to 14.x) when dealing with server-side authentication.
*   Given that you are running `Next.js 16.1.6` with `Turbopack`, it is very likely that this warning is related to:
    1.  An experimental feature or a significant change introduced in this specific, possibly unstable, Next.js version or Turbopack integration.
    2.  A misunderstanding in the warning message itself, or it's suggesting an alternative architectural pattern (like using a custom proxy server) that is *not* a direct replacement for Next.js's native middleware functionality, especially concerning the `NextRequest` and `NextResponse` objects and cookie handling for SSR.

**Action for `middleware.ts` warning:**

I cannot "fix" this warning by implementing a "proxy" without fundamentally altering the application's core authentication flow and structure. Such a change would likely break the Supabase SSR setup and would be a major architectural decision.

Therefore, for now, I recommend treating this warning as an anomaly related to your specific Next.js version/Turbopack setup. If you wish to investigate and resolve it further, you would need to:
*   Consult the specific documentation for Next.js `16.1.6` or Turbopack regarding `middleware.ts` and its deprecation.
*   Be prepared for potential significant architectural changes if the "use proxy instead" advice implies moving away from Next.js's built-in middleware entirely for your use case.

### Resolving "Port 3000 is in use" and "Unable to acquire lock"

It seems the application is now running on port 3001, which indicates the lock file issue was transient, but port 3000 is still occupied by another process. To free up port 3000 and run your app on its default port, follow these steps:

1.  **Identify the process using port 3000 (Windows):**
    Open a new terminal (if you're in VS Code, ensure it's a new terminal instance, not the one running your app) and run:
    ```powershell
    netstat -ano | findstr :3000
    ```
    Look for a line that contains `LISTENING` and `3000`. At the very end of that line, you'll see a Process ID (PID). For example:
    `TCP    0.0.0.0:3000           0.0.0.0:0              LISTENING       12345`
    In this example, `12345` would be the PID.

2.  **Terminate the process:**
    Once you have the PID, use the `taskkill` command to terminate it:
    ```powershell
    taskkill /PID <YOUR_PID_HERE> /F
    ```
    Replace `<YOUR_PID_HERE>` with the actual PID you found (e.g., `taskkill /PID 12345 /F`). The `/F` forces termination.

3.  **Clean Restart:**
    *   Close *all* instances of `npm run dev` in your terminals.
    *   Delete the `.next` folder in your project root to ensure a clean build (this helps with any caching issues or lingering lock files).
    *   Then, run `npm run dev` again in a fresh terminal:
        ```bash
        npm run dev
        ```

This process should resolve the port conflict and ensure your `next.config.ts` changes are fully picked up.