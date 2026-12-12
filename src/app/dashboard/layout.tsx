import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * Every dashboard route is session-scoped; the role layouts add the guard
 * chrome, this one only keeps the pages out of search results.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
