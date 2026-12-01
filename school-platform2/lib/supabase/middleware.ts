import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";
import type { UserRole } from "@/types/database.types";

const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin",
  teacher: "/teacher",
  student: "/student",
  parent: "/parent",
};

const PUBLIC_PATHS = ["/login", "/auth/callback", "/unauthorized"];

function isPublicPath(pathname: string) {
  return (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon")
  );
}

function roleFromPath(pathname: string): UserRole | null {
  for (const role of Object.keys(ROLE_HOME) as UserRole[]) {
    if (pathname.startsWith(ROLE_HOME[role])) return role;
  }
  return null;
}

/**
 * Refreshes the Supabase session and applies role-based routing:
 *  - signed-out users are sent to /login
 *  - signed-in users hitting /login are sent to their dashboard
 *  - signed-in users hitting another role's area are sent to /unauthorized
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (!user) {
    if (!isPublicPath(pathname)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return response;
  }

  // User is signed in: look up their role to drive redirects.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = profile?.role as UserRole | undefined;

  if (pathname === "/login" || pathname === "/") {
    return NextResponse.redirect(
      new URL(role ? ROLE_HOME[role] : "/unauthorized", request.url)
    );
  }

  const requiredRole = roleFromPath(pathname);
  if (requiredRole && requiredRole !== role) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return response;
}
