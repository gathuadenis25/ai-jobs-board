import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/logo";
import { AdminSidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-ink-950 p-4 md:flex">
        <div className="mb-8 px-2 pt-2">
          <Logo dark />
          <p className="mt-1 px-0.5 text-xs text-slate-500">Admin</p>
        </div>
        <AdminSidebar />
        <form action={logout} className="mt-auto">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white">
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="border-b border-slate-200 bg-ink-950 p-3 md:hidden">
          <details>
            <summary className="cursor-pointer text-sm font-semibold text-white">Menu</summary>
            <div className="mt-3">
              <AdminSidebar />
            </div>
          </details>
        </div>
        <main className="mx-auto max-w-7xl p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
