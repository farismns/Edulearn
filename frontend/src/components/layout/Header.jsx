import { GraduationCap, Menu } from "lucide-react";

export default function Header({ title = "Dashboard", onMenuClick, menuOpen = false }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-6 lg:static lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <button
          id="mobile-navigation-trigger"
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-text-secondary hover:bg-surface-secondary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
        >
          <Menu size={21} aria-hidden="true" />
        </button>

        <div className="flex h-8 w-8 items-center justify-center rounded-control bg-primary text-white lg:hidden">
          <GraduationCap size={19} />
        </div>

        <span className="text-base font-semibold text-text-primary lg:hidden">
          EduLearn
        </span>
      </div>

      <h1 className="min-w-0 truncate text-right text-sm font-semibold text-text-primary sm:text-base lg:text-left">
        {title}
      </h1>
    </header>
  );
}
