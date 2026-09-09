"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";

export default function ProtectedLayout({ children }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const initialLoad = useRef(true);
  const [isNavigating, setIsNavigating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!status.loading && !user) {
      router.replace("/login");
    }
  }, [status.loading, user, router]);

  useEffect(() => {
    // Auto-close mobile sidebar when navigating
    setSidebarOpen(false);

    if (initialLoad.current) {
      initialLoad.current = false;
      return;
    }
    setIsNavigating(true);
    const timer = setTimeout(() => setIsNavigating(false), 450);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (status.loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-sand-50">
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-h-screen flex-1 flex-col min-w-0">
          <Topbar 
            isNavigating={isNavigating} 
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)} 
          />
          <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8 max-w-7xl w-full mx-auto">{children}</main>
        </div>
      </div>
    </div>
  );
}
