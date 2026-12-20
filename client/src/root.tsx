"use client";

// Root component for the standalone build. In the Muse Space this
// wiring lived in client/src/main.tsx (React root + the SDK's shared
// QueryClient + an error boundary). Here Next.js owns the root, so
// this component keeps the same pieces: the react-query provider and
// the error boundary with its safe recovery screen.

import { QueryClientProvider } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { queryClient } from "./query-client";
import "./theme.css";

// The app is a purely client-side single-page app (it reads its route
// from window.location.hash at first render, exactly like the Space
// build did), so it must never be server-rendered.
const App = dynamic(() => import("./App").then((m) => m.App), { ssr: false });

class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error("Dollar Rules Finance render failed", error, info.componentStack);
  }

  override render(): ReactNode {
    if (this.state.failed) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-5 text-[var(--text)]">
          <section className="w-full max-w-md rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-[0_8px_24px_rgba(11,29,51,0.08)]">
            <h1 className="text-xl font-semibold">This page needs a fresh start</h1>
            <p className="mt-2 text-sm leading-6 text-[var(--dim)]">Your data is safe. Reload the page to reconnect and continue.</p>
            <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-[var(--radius)] bg-[#0b1d33] px-4 py-2.5 text-sm font-semibold text-white dark:bg-[#e9eff6] dark:text-[#0b1d33]">
              Reload page
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

export function Root() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
