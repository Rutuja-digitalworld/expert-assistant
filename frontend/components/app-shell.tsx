
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  Calendar,
  MessageSquare,
  Upload,
  Settings,
  Sparkles,
  Menu,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/notes", label: "Notes", icon: FileText },
  { href: "/events", label: "Calendar", icon: Calendar },
  { href: "/documents", label: "Documents", icon: Upload },
  { href: "/chat", label: "AI Assistant", icon: MessageSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-white p-4">
        <div className="flex items-center gap-2 px-2 py-3 mb-4">
          <Sparkles className="h-5 w-5 text-blue-600" />
          <span className="font-bold text-lg tracking-tight">
            Expert Assistant
          </span>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Bar */}
        <header className="h-14 border-b bg-white px-4 md:px-8 flex items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            {/* Mobile Drawer */}
            <Sheet>
              <SheetTrigger
                aria-label="Open navigation menu"
                className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-slate-100"
              >
                <Menu className="h-5 w-5" />
              </SheetTrigger>

              <SheetContent side="left" className="w-64 p-4">
                <SheetHeader className="text-left px-2">
                  <SheetTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    Expert Assistant
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Navigate through your workspace.
                  </SheetDescription>
                </SheetHeader>

                <nav className="flex flex-col gap-1 mt-6">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;

                    return (
                      <SheetClose key={item.href}>
                        <Link
                          href={item.href}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            active
                              ? "bg-blue-50 text-blue-700"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {item.label}
                        </Link>
                      </SheetClose>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>

            <span className="font-semibold text-sm text-slate-600">
              Personal Workspace · Zero to Hero
            </span>
          </div>

          <Link
            href="/auth"
            className="text-sm font-medium text-blue-600 hover:underline shrink-0"
          >
            Account
          </Link>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
