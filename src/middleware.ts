import { NextResponse, type NextRequest } from "next/server";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type RedirectRule = {
  from: string;
  to: string;
  statusCode: number;
};

function normalizePath(value: string) {
  if (value === "/") return value;
  return value.replace(/\/+$/, "");
}

function isAssetPath(pathname: string) {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/games") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/ads.txt" ||
    pathname === "/favicon.ico" ||
    /\.[a-z0-9]+$/i.test(pathname)
  );
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (isAssetPath(pathname)) return NextResponse.next();

  try {
    const response = await fetch(`${apiUrl}/api/v1/seo`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return NextResponse.next();

    const data = (await response.json()) as { redirects?: RedirectRule[] };
    const currentPath = normalizePath(pathname);
    const currentWithQuery = `${currentPath}${search}`;

    const match = (data.redirects ?? []).find((redirect) => {
      const from = normalizePath(redirect.from.split("?")[0] ?? redirect.from);
      return redirect.from.includes("?")
        ? normalizePath(redirect.from) === currentWithQuery
        : from === currentPath;
    });

    if (!match) return NextResponse.next();

    const target = new URL(match.to, request.url);
    if (target.pathname === pathname) return NextResponse.next();

    return NextResponse.redirect(target, match.statusCode === 302 ? 302 : 301);
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|ads.txt|api|admin|games).*)",
  ],
};
