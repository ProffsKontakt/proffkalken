import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types/database.types";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll called from Server Component -- middleware handles refresh
          }
        },
      },
    }
  );
}

/**
 * Request-scoped cached auth. React's cache() deduplicates across
 * the entire server render so layout, page, and actions share ONE
 * Supabase client + auth round-trip instead of 2-3 separate ones.
 *
 * Returns the same client that performed getUser(), ensuring any
 * token refresh is preserved for subsequent queries (critical for RLS).
 */
export const getAuth = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
});

/** Convenience shorthand — returns just the user. */
export const getAuthUser = cache(async () => {
  const { user } = await getAuth();
  return user;
});
