"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  CalendarDays,
  ClipboardList,
  CreditCard,
  X,
} from "lucide-react";

const navigationItems = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Students",
    href: "/students",
    icon: Users,
  },
  {
    label: "Subjects",
    href: "/subjects",
    icon: BookOpen,
  },
  {
    label: "Classes",
    href: "/classes",
    icon: GraduationCap,
  },
  {
    label: "Schedules",
    href: "/schedules",
    icon: CalendarDays,
  },
  {
    label: "Learning Records",
    href: "/learning-records",
    icon: ClipboardList,
  },
  {
    label: "Payments",
    href: "/payments",
    icon: CreditCard,
  },
];

export default function Sidebar({ mobileOpen = false, onMobileClose = () => {} }) {
  const pathname = usePathname();

  return (
    <>
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-border bg-surface lg:flex">
      {/* Brand */}
      <div className="flex h-16 items-center border-b border-border px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-control bg-primary text-white">
            <GraduationCap size={21} />
          </div>

          <span className="text-lg font-semibold tracking-tight text-text-primary">
            EduLearn
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-5"
      >
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
          Main Menu
        </p>

        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-10 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary-soft text-primary"
                  : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />

              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <p className="text-xs text-text-muted">
          EduLearn Personal Tutor Management
        </p>

        <p className="mt-1 text-xs text-text-muted">Version 2.0</p>
      </div>
    </aside>

    <div
      className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? "visible" : "invisible pointer-events-none"}`}
      aria-hidden={!mobileOpen}
      inert={!mobileOpen}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close navigation menu"
        onClick={onMobileClose}
        className={`absolute inset-0 h-full w-full bg-slate-950/40 transition-opacity duration-200 ${mobileOpen ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
        className={`absolute inset-y-0 left-0 flex w-[min(82vw,320px)] flex-col border-r border-border bg-surface shadow-xl transition-transform duration-200 ease-out ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-control bg-primary text-white">
              <GraduationCap size={21} />
            </div>
            <span className="text-lg font-semibold tracking-tight text-text-primary">EduLearn</span>
          </div>
          <button
            id="mobile-navigation-close"
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-control text-text-secondary hover:bg-surface-secondary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">Main Menu</p>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors ${isActive ? "bg-primary-soft text-primary" : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"}`}
              >
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="shrink-0 border-t border-border p-4">
          <p className="text-xs text-text-muted">EduLearn Personal Tutor Management</p>
          <p className="mt-1 text-xs text-text-muted">Version 2.0</p>
        </div>
      </aside>
    </div>
    </>
  );
}
