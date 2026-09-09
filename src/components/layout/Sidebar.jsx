"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

import { navigation } from "@/constants/navigation";
import { cn } from "@/lib/utils";

const SidebarContent = ({ pathname, onClose }) => (
  <div className="flex h-full flex-col">
    <div className="mb-8 flex items-center justify-between">
      <div>
        <div className="text-[10px] uppercase tracking-[0.35em] text-sand-500 font-semibold">
          Zasha Collections
        </div>
        <div className="text-2xl font-serif font-bold text-ink-900 mt-1">
          Executive CMS
        </div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="rounded-lg p-2 text-sand-600 hover:bg-sand-200 lg:hidden transition-colors"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      )}
    </div>

    <nav className="flex-1 space-y-1.5 overflow-y-auto">
      {navigation.map((item) => {
        const isActive = pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onClose}
            className={cn(
              "flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-ink-900 text-sand-50 shadow-soft"
                : "text-sand-700 hover:bg-sand-200/60 hover:text-ink-900"
            )}
          >
            <Icon size={18} className={isActive ? "text-amber-400" : "text-sand-500"} />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>

    <div className="pt-6 border-t border-sand-200 text-xs text-sand-500 flex items-center justify-between">
      <span>Version 1.2</span>
      <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" title="API Connected" />
    </div>
  </div>
);

const Sidebar = ({ isOpen = false, onClose }) => {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-sand-200 bg-sand-50/90 px-6 py-8 lg:block min-h-screen">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile Drawer Backdrop & Slide-out */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-sand-50 px-6 py-8 shadow-card border-r border-sand-200 flex flex-col animate-in slide-in-from-left duration-300">
            <SidebarContent pathname={pathname} onClose={onClose} />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
