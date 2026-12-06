"use client"

import { useLayoutEffect } from "react"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

const STORAGE_KEY = "pizzahub-theme"

function storedTheme(): "light" | "dark" | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === "dark" || value === "light" ? value : null
  } catch {
    return null
  }
}

function preferredTheme(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function ThemeToggle({ className }: { className?: string }) {
  // The inline script in the root layout applies the theme before paint. In
  // development React's Strict Mode remounts and resets <html>, so re-apply it
  // here before the browser paints. A no-op in production.
  useLayoutEffect(() => {
    const theme = storedTheme() ?? preferredTheme()
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [])

  function toggle() {
    const isDark = !document.documentElement.classList.contains("dark")

    document.documentElement.classList.toggle("dark", isDark)

    try {
      localStorage.setItem(STORAGE_KEY, isDark ? "dark" : "light")
    } catch {
      // Private browsing can reject writes; the class still switches this page.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title="Toggle colour theme"
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-xl border border-black/10 bg-card text-foreground outline-none transition-colors hover:bg-black/4 focus-visible:ring-3 focus-visible:ring-ring/40",
        className,
      )}
    >
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="sr-only hidden dark:block">Switch to light theme</span>
      <Sun aria-hidden="true" className="hidden size-5 text-brand-orange dark:block" />
      <Moon aria-hidden="true" className="block size-5 dark:hidden" />
    </button>
  )
}
