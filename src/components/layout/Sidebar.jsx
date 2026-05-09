"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { navigation } from "@/constants/navigation";
import { cn } from "@/lib/utils";

const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 border-r border-sand-200 bg-sand-50/90 px-6 py-8 lg:block">
      <div className="mb-10">
        <div className="text-xs uppercase tracking-[0.3em] text-sand-500">
          Zasha
        </div>
        <div className="text-2xl font-semibold text-ink-900">
          Collections CMS
        </div>
      </div>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
                isActive
                  ? "bg-ink-900 text-sand-50 shadow-soft"
                  : "text-sand-700 hover:bg-sand-100"
              )}
            >
              <Icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
