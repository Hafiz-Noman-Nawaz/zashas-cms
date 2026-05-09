import {
  BarChart3,
  LayoutDashboard,
  Package,
  Percent,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  CreditCard
} from "lucide-react";

export const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: Package },
  { name: "Categories", href: "/categories", icon: Tag },
  { name: "Offers", href: "/offers", icon: Percent },
  { name: "Orders", href: "/orders", icon: ShoppingBag },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Users", href: "/users", icon: Users },
  { name: "Payment Methods", href: "/payment-methods", icon: CreditCard },
  { name: "Settings", href: "/settings", icon: Settings }
];

export const getPageTitle = (pathname) => {
  const item = navigation.find((link) => pathname.startsWith(link.href));
  return item?.name || "Dashboard";
};
