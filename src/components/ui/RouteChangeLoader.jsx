"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const RouteChangeLoader = () => {
  const pathname = usePathname();
  const initialLoad = useRef(true);
  const [isNavigating, setIsNavigating] = useState(false);

  const isPublicRoute = pathname === "/login" || pathname === "/";

  useEffect(() => {
    if (!isPublicRoute) {
      setIsNavigating(false);
      return;
    }

    if (initialLoad.current) {
      initialLoad.current = false;
      return;
    }

    setIsNavigating(true);
    const timer = setTimeout(() => setIsNavigating(false), 450);
    return () => clearTimeout(timer);
  }, [pathname, isPublicRoute]);

  if (!isPublicRoute) {
    return null;
  }

  return (
    <div
      className={`fixed inset-x-0 top-0 z-50 h-0.5 bg-gradient-to-r from-amber-500 via-rose-500 to-sand-300 transition-opacity duration-200 ${
        isNavigating ? "opacity-100 animate-pulse" : "opacity-0"
      }`}
    />
  );
};

export default RouteChangeLoader;
