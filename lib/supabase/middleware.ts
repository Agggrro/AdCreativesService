import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";

/**
 * Refresh the Supabase auth session cookie on each request. Standard
 * @supabase/ssr middleware pattern: read cookies from the request, let
 * supabase.auth.getUser() rotate them, and write them onto the response.
 */
export async function updateSession(
  request: NextRequest,
  requestHeaders?: Headers,
): Promise<NextResponse> {
  // When middleware has a header to pass into the render (the language, ADR-0040),
  // every `NextResponse.next` has to carry it — `setAll` builds a fresh response,
  // and a later one would otherwise drop the header the page is about to read.
  const forwarded = requestHeaders ? { request: { headers: requestHeaders } } : { request };
  let response = NextResponse.next(forwarded);

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          // `requestHeaders` is a snapshot. `request.cookies.set` updates the
          // NextRequest's own headers, not that snapshot, so a render that read
          // the snapshot would still see the pre-refresh session. Copy the
          // cookie header the jar just wrote, already serialized.
          if (requestHeaders) {
            const cookie = request.headers.get("cookie");
            if (cookie) requestHeaders.set("cookie", cookie);
            else requestHeaders.delete("cookie");
          }
          response = NextResponse.next(forwarded);
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  await supabase.auth.getUser();
  return response;
}
