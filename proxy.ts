import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { routeRedirect } from "@/lib/permissions";

export default auth((request) => {
  const target = routeRedirect(request.auth?.user.role ?? null, request.nextUrl.pathname);
  if (target) return NextResponse.redirect(new URL(target, request.nextUrl));
});

// Las rutas /api verifican la sesión por su cuenta.
export const config = {
  matcher: ["/((?!api|_next|diseno|icons|landing|manifest.webmanifest|icon.png|apple-icon.png).*)"],
};
