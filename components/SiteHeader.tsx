import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800/70 bg-[#08090a]/90 backdrop-blur">
      <div className="mx-auto flex h-12 max-w-6xl items-center gap-6 px-5 text-xs">
        <Link href="/" className="font-semibold tracking-wide text-zinc-100">TAWT</Link>
        <nav className="flex items-center gap-5 text-zinc-500">
          <Link href="/#product" className="hover:text-zinc-200">Product</Link>
          <Link href="/#proof" className="hover:text-zinc-200">Proof</Link>
          <Link href="/docs" className="hover:text-zinc-200">Docs</Link>
        </nav>
        <Link href="/app" className="ml-auto rounded-full border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:border-zinc-500">
          Open app ↗
        </Link>
      </div>
    </header>
  );
}
