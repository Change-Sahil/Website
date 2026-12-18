// src/middleware.ts
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

// Spanisch und Türkisch sind vorerst abgeschaltet. Bestehende Links und
// Suchtreffer auf /es/… und /tr/… landen dauerhaft auf der englischen Fassung.
export default function middleware(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/(es|tr)(\/.*)?$/);
  if (match) {
    const url = request.nextUrl.clone();
    url.pathname = `/en${match[2] ?? ""}`;
    return NextResponse.redirect(url, 308);
  }
  return intl(request);
}

export const config = {
  matcher: [
    // Match all paths except: API routes, static files, Next.js internals, images
    "/((?!api|_next/static|_next/image|favicon.ico|images|.*\\..*).*)",
  ],
};
