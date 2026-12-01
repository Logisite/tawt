"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavItem = { title: string; href: string };
type NavGroup = { title: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    title: "Start here",
    items: [
      { title: "What is Tawt", href: "/docs" },
      { title: "Quickstart", href: "/docs/quickstart" },
      { title: "FAQ", href: "/docs/faq" },
    ],
  },
  {
    title: "The system",
    items: [
      { title: "Desk modules", href: "/docs/desk-modules" },
      { title: "Allocation math", href: "/docs/allocation" },
      { title: "Intents and miners", href: "/docs/intents" },
      { title: "Budget and receipts", href: "/docs/receipts" },
      { title: "Failure states", href: "/docs/failures" },
    ],
  },
  {
    title: "Reference",
    items: [
      { title: "API endpoints", href: "/docs/api" },
      { title: "Operations", href: "/docs/operations" },
    ],
  },
];

const PAGES = NAV.flatMap((group) => group.items);

function SearchBox() {
  const [query, setQuery] = useState("");
  const results = query.trim()
    ? PAGES.filter((page) => page.title.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="relative mt-6">
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Ask a question..."
        className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-zinc-600"
      />
      {results.length > 0 && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 rounded-md border border-zinc-800 bg-zinc-950 p-1 shadow-xl">
          {results.map((page) => (
            <Link key={page.href} href={page.href} onClick={() => setQuery("")}
              className="block rounded px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900">
              {page.title}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function CopyButton() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="mt-2 shrink-0 rounded border border-zinc-800 px-2 py-1 text-[10px] text-zinc-500 hover:border-zinc-600"
      onClick={() => {
        navigator.clipboard.writeText(window.location.href).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        });
      }}
    >
      {copied ? "Copied" : "Copy page"}
    </button>
  );
}

export default function DocsShell({
  children,
  title,
  subtitle,
  toc,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  toc: Array<{ id: string; label: string }>;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-zinc-200">
      <div className="border-b border-amber-900/40 bg-amber-950/20 px-4 py-1.5 text-center text-[11px] text-amber-200/80">
        Tawt is live on Telegraph testnet · <Link href="/app" className="underline">open the app ↗</Link>
      </div>

      <header className="sticky top-0 z-20 flex h-12 items-center gap-5 border-b border-zinc-800/80 bg-[#0b0b0c]/95 px-5 backdrop-blur">
        <Link href="/" className="text-sm font-semibold tracking-wide text-zinc-100">TAWT</Link>
        <Link href="/docs" className="text-xs text-zinc-500 hover:text-zinc-200">Docs</Link>
        <Link href="/#product" className="text-xs text-zinc-500 hover:text-zinc-200">Product</Link>
        <Link href="/#proof" className="text-xs text-zinc-500 hover:text-zinc-200">Proof</Link>
        <div className="ml-auto flex items-center gap-3">
          <span className="hidden rounded border border-zinc-800 px-2 py-1 font-mono text-[10px] text-zinc-600 sm:inline">⌘K</span>
          <Link href="/app" className="rounded-full bg-zinc-100 px-4 py-1.5 text-xs font-medium text-zinc-900 hover:bg-white">Open app</Link>
        </div>
      </header>

      <nav className="flex gap-1 overflow-x-auto border-b border-zinc-800/80 px-4 py-2 lg:hidden">
        {PAGES.map((page) => (
          <Link key={page.href} href={page.href}
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] ${pathname === page.href ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-200"}`}>
            {page.title}
          </Link>
        ))}
      </nav>

      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-12 hidden max-h-[calc(100svh-3rem)] w-60 shrink-0 self-start overflow-y-auto border-r border-zinc-800/80 px-4 py-6 lg:block">
          <SearchBox />
          <nav className="mt-8 space-y-6">
            {NAV.map((group) => (
              <div key={group.title}>
                <div className="px-2 text-[10px] uppercase tracking-widest text-zinc-600">{group.title}</div>
                <div className="mt-2 space-y-0.5">
                  {group.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link key={item.href} href={item.href}
                        className={`block rounded border-l-2 px-2 py-1.5 text-xs ${active ? "border-amber-400 bg-zinc-900 text-zinc-100" : "border-transparent text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"}`}>
                        {item.title}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        <article className="min-w-0 flex-1 px-5 py-10 sm:px-10">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-4xl font-semibold tracking-tight text-zinc-50">{title}</h1>
                <p className="mt-3 text-lg leading-7 text-zinc-500">{subtitle}</p>
              </div>
              <CopyButton />
            </div>
            <div className="prose-docs mt-10">{children}</div>

            <div className="mt-16 border-t border-zinc-800 pt-6 text-xs text-zinc-600">
              <Link href="/docs" className="hover:text-zinc-300">← All documentation</Link>
            </div>
          </div>
        </article>

        <aside className="hidden w-52 shrink-0 px-5 py-10 xl:block">
          <div className="sticky top-24">
            <div className="text-[10px] uppercase tracking-widest text-zinc-600">On this page</div>
            <div className="mt-3 space-y-2">
              {toc.map((entry) => (
                <a key={entry.id} href={`#${entry.id}`} className="block text-xs text-zinc-500 hover:text-zinc-200">{entry.label}</a>
              ))}
            </div>
            <div className="mt-8 border-t border-zinc-800 pt-5 text-[11px] text-zinc-600">
              Testnet · Sepolia · faucet USDC
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
