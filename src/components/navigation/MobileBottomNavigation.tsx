"use client";

import { Home, LayoutGrid, UserRound } from "lucide-react";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { Link } from "@/i18n/routing";
import { useAuth } from "@/lib/auth/AuthContext";

export default function MobileBottomNavigation() {
  const locale = useLocale();
  const pathname = usePathname();
  const { user } = useAuth();
  const isMn = locale === "mn";
  const homePath = `/${locale}`;
  const profileHref = user ? "/profile" : "/login";
  const items = [
    { href: "/", label: isMn ? "Нүүр" : "Home", Icon: Home, active: pathname === homePath || pathname === `${homePath}/` },
    { href: "/products", label: isMn ? "Бүтээгдэхүүн" : "Products", Icon: LayoutGrid, active: pathname.startsWith(`${homePath}/products`) },
    { href: profileHref, label: isMn ? "Профайл" : "Profile", Icon: UserRound, active: pathname.startsWith(`${homePath}/profile`) || pathname.startsWith(`${homePath}/login`) || pathname.startsWith(`${homePath}/register`) },
  ];

  return (
    <nav className="mobile-bottom-navigation" aria-label={isMn ? "Үндсэн навигаци" : "Primary navigation"}>
      {items.map(({ href, label, Icon, active }) => (
        <Link key={label} href={href} className="mobile-bottom-navigation-item" data-active={active ? "true" : undefined} aria-current={active ? "page" : undefined}>
          <Icon aria-hidden="true" size={21} strokeWidth={active ? 2.2 : 1.8} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
