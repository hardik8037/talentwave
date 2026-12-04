import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PortfolioNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center text-primary-text">
      <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan">
        404 · Showcase Not Found
      </span>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-secondary-text">
        The requested portfolio route does not exist. Return to the TalentWave Digital client showcase or visit the main agency site.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-cyan px-6 py-3 text-sm font-semibold text-canvas transition hover:bg-cyan-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Portfolio</span>
        </Link>
        <a
          href="https://talentwavedigital.com"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-surface px-6 py-3 text-sm font-medium text-primary-text transition hover:border-cyan hover:text-cyan"
        >
          <span>Visit Main Website</span>
        </a>
      </div>
    </main>
  );
}
