import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <p className="font-mono text-[10px] text-muted-foreground">404</p>
        <h1 className="mt-2 text-2xl font-medium text-foreground">Sayfa bulunamadı</h1>
        <Link href="/" className="mt-4 inline-block text-sm text-primary hover:underline">
          Ana sayfaya dön
        </Link>
      </div>
    </div>
  );
}
