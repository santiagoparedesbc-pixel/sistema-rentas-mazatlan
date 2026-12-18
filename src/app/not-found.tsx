import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <main className="grid min-h-dvh place-items-center bg-ground px-4">
      <div className="max-w-md text-center">
        <svg viewBox="0 0 32 32" className="mx-auto size-12" aria-hidden>
          <rect width="32" height="32" rx="8" fill="#0e6b66" />
          <path d="M6 21c3.3 0 3.3-3 6.7-3s3.3 3 6.6 3 3.4-3 6.7-3" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="16" cy="11.5" r="3.2" fill="#fff" />
        </svg>
        <p className="mt-8 text-sm font-medium text-ink-3 cifras">Error 404</p>
        <h1 className="mt-2 text-[28px] leading-8 font-semibold tracking-[-0.02em] text-balance">Esta página se fue con la marea</h1>
        <p className="mt-4 text-ink-2">Puede que la dirección tenga un error o que el departamento ya no esté publicado.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link href="/web" className="presionable inline-flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-medium text-white hover:bg-ink-hover">
            Ver departamentos
          </Link>
          <Link href="/" className="presionable inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-medium hover:border-ink-3">
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
