"use client";

import { ChevronDown, Globe, Home, Menu, ShoppingCart, UserRound, X } from "lucide-react";
import { useAtomValue, useSetAtom } from "jotai";
import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { Link } from "@/i18n/routing";
import Image from "@/components/common/Image";
import { NavbarProductSearch } from "@/components/layout/NavbarProductSearch";
import { MobileUtilityLinks } from "@/components/layout/TopUtilityBar";
import { getSiteCopy } from "@/lib/site-copy";
import { useAuth } from "@/lib/auth/AuthContext";
import type { NavbarSearchProduct } from "@/lib/product-search";
import { cartCountAtom, cartDrawerOpenAtom } from "@/store/cart.store";
import type { MegaMenuData } from "@/types/mega-menu";

type HeaderProps = {
  megaMenu: MegaMenuData;
  searchProducts: NavbarSearchProduct[];
};

export default function Header({ megaMenu, searchProducts }: HeaderProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const isMn = locale === "mn";
  const t = getSiteCopy(locale);
  const { user } = useAuth();
  const cartCount = useAtomValue(cartCountAtom);
  const setCartDrawerOpen = useSetAtom(cartDrawerOpenAtom);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileBrandsOpen, setMobileBrandsOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const [activeMegaCategory, setActiveMegaCategory] = useState(megaMenu.categories[0]?.key ?? "");
  const [headerHover, setHeaderHover] = useState(false);
  const [headerFocusWithin, setHeaderFocusWithin] = useState(false);
  const [edgeReveal, setEdgeReveal] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const headerRef = useRef<HTMLElement>(null);
  const edgeRevealRef = useRef(false);
  const productsLinkRef = useRef<HTMLAnchorElement>(null);
  const brandsLinkRef = useRef<HTMLAnchorElement>(null);

  function switchLanguage(nextLocale: "mn" | "en") {
    const url = new URL(window.location.href);
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "mn" || parts[0] === "en") parts[0] = nextLocale;
    else parts.unshift(nextLocale);
    url.pathname = "/" + parts.join("/");
    window.location.assign(url.toString());
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      const returnFocus = megaMenuOpen ? productsLinkRef : brandMenuOpen ? brandsLinkRef : null;
      setMegaMenuOpen(false);
      setBrandMenuOpen(false);
      setMobileOpen(false);
      setMobileProductsOpen(false);
      setMobileBrandsOpen(false);
      returnFocus?.current?.focus();
    }
  }

  function openMegaMenu() {
    if (!megaMenu.categories.length) return;
    if (!megaMenuOpen) setActiveMegaCategory(megaMenu.categories[0].key);
    setBrandMenuOpen(false);
    setMegaMenuOpen(true);
  }

  function openBrandMenu() {
    if (!megaMenu.brands.length) return;
    setMegaMenuOpen(false);
    setBrandMenuOpen(true);
  }

  function handleProductsKeyDown(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    if (!megaMenuOpen) flushSync(openMegaMenu);
    document.querySelector<HTMLButtonElement>("#robotmall-mega-menu .mega-menu-category")?.focus();
  }

  function handleBrandsKeyDown(event: KeyboardEvent<HTMLAnchorElement>) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    if (!brandMenuOpen) flushSync(openBrandMenu);
    document.querySelector<HTMLAnchorElement>("#robotmall-brand-menu .mega-menu-brand-card")?.focus();
  }

  function handleCategoryKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const nextIndex = (index + (event.key === "ArrowDown" ? 1 : -1) + megaMenu.categories.length) % megaMenu.categories.length;
    setActiveMegaCategory(megaMenu.categories[nextIndex].key);
    const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(".mega-menu-category");
    buttons?.[nextIndex]?.focus();
  }

  useEffect(() => {
    function updateNavbar() {
      const currentScrollY = Math.max(window.scrollY, 0);
      const delta = currentScrollY - lastScrollY.current;
      const interactionLocked = mobileOpen || megaMenuOpen || brandMenuOpen || headerHover || headerFocusWithin || edgeReveal;

      if (currentScrollY < 80 || interactionLocked) {
        setHidden(false);
        lastScrollY.current = currentScrollY;
      } else if (delta > 12) {
        setHidden(true);
        lastScrollY.current = currentScrollY;
      } else if (delta < -12) {
        setHidden(false);
        lastScrollY.current = currentScrollY;
      }
    }

    lastScrollY.current = Math.max(window.scrollY, 0);
    window.addEventListener("scroll", updateNavbar, { passive: true });
    return () => window.removeEventListener("scroll", updateNavbar);
  }, [brandMenuOpen, edgeReveal, headerFocusWithin, headerHover, megaMenuOpen, mobileOpen]);

  useEffect(() => {
    function handleTopEdgePointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;

      if (event.clientY <= 30 && window.scrollY >= 80) {
        edgeRevealRef.current = true;
        setEdgeReveal(true);
        setHidden(false);
        return;
      }

      if (!edgeRevealRef.current) return;
      if (event.target instanceof Node && headerRef.current?.contains(event.target)) return;

      edgeRevealRef.current = false;
      setEdgeReveal(false);
      if (window.scrollY >= 80) setHidden(true);
    }

    window.addEventListener("pointermove", handleTopEdgePointer, { passive: true });
    return () => window.removeEventListener("pointermove", handleTopEdgePointer);
  }, []);

  const navLinkClass = "flex h-full items-center text-[15px] font-normal tracking-[-.01em]";
  const utilityButtonClass = "navbar-utility-icon";
  const mobileButtonClass = `${utilityButtonClass} navbar-mobile-menu-button`;
  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/preorder", label: t.nav.services },
    { href: "/products", label: t.nav.equipment, menu: "products" },
    { href: "/products", label: isMn ? "Брэнд" : "Brands", menu: "brands" },
    { href: "/blog", label: isMn ? "Блог" : "Blog" },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];
  const isActive = (href: string) => {
    const localizedPath = `/${locale}${href === "/" ? "" : href}`;
    return href === "/" ? pathname === localizedPath || pathname === `${localizedPath}/` : pathname.startsWith(localizedPath);
  };
  const activeMegaCategoryData = megaMenu.categories.find((category) => category.key === activeMegaCategory) ?? megaMenu.categories[0];

  return (
    <header
      ref={headerRef}
      data-hovered={headerHover ? "true" : undefined}
      data-hidden={hidden ? "true" : "false"}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHeaderHover(true)}
      onMouseLeave={() => {
        setHeaderHover(false);
        setMegaMenuOpen(false);
        setBrandMenuOpen(false);
        if (edgeReveal && window.scrollY >= 80) setHidden(true);
        edgeRevealRef.current = false;
        setEdgeReveal(false);
      }}
      onFocusCapture={() => setHeaderFocusWithin(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setHeaderFocusWithin(false);
          setMegaMenuOpen(false);
          setBrandMenuOpen(false);
        }
      }}
      className={
        "navbar-shell fixed inset-x-0 top-[34px] z-[100] w-full border-b text-white backdrop-blur-[12px] will-change-transform " +
        (hidden ? "pointer-events-none" : "")
      }
    >
      <div className="navbar-primary-row flex h-16 w-full items-center gap-5 px-5 sm:px-8 lg:px-10 2xl:px-14">
        <Link href="/" aria-label={isMn ? "ROBOT MALL — Нүүр хуудас" : "ROBOT MALL — Home"} className="navbar-logo-home-link flex shrink-0 items-center">
          <span className="navbar-logo-stage" aria-hidden="true">
            <span className="navbar-logo-icon-square">
              <span className="navbar-logo-icon-rail">
                <span className="navbar-logo-icon-panel">
                  <Image src="/robotmall-logo-navbar.png" alt="" width={2048} height={355} priority className="navbar-logo-symbol-image" />
                </span>
                <span className="navbar-logo-icon-panel navbar-logo-home-icon">
                  <Home size={22} strokeWidth={1.9} />
                </span>
              </span>
            </span>
            <span className="navbar-logo-text-window">
              <span className="navbar-logo-text navbar-logo-text-default">
                <Image src="/robotmall-logo-navbar.png" alt="" width={2048} height={355} priority className="navbar-logo-wordmark-image" />
              </span>
              <span className="navbar-logo-text navbar-logo-text-home">{isMn ? "Нүүр хуудас" : "Home"}</span>
            </span>
          </span>
        </Link>

        <nav className="ml-4 hidden h-full items-center gap-7 xl:flex 2xl:ml-9 2xl:gap-10">
          {navItems.map((item) => {
            const isProducts = item.menu === "products";
            const isBrands = item.menu === "brands";
            const active = !isBrands && isActive(item.href);

            return (
              <div
                key={`${item.href}-${item.menu ?? item.label}`}
                className="flex h-full items-center"
                onMouseEnter={() => {
                  if (isProducts) openMegaMenu();
                  else if (isBrands) openBrandMenu();
                  else {
                    setMegaMenuOpen(false);
                    setBrandMenuOpen(false);
                  }
                }}
              >
                <Link
                  ref={isProducts ? productsLinkRef : isBrands ? brandsLinkRef : undefined}
                  href={item.href}
                  aria-haspopup={isProducts || isBrands ? "true" : undefined}
                  aria-expanded={isProducts ? megaMenuOpen : isBrands ? brandMenuOpen : undefined}
                  aria-controls={isProducts ? "robotmall-mega-menu" : isBrands ? "robotmall-brand-menu" : undefined}
                  onFocus={() => {
                    if (isProducts) openMegaMenu();
                    else if (isBrands) openBrandMenu();
                    else {
                      setMegaMenuOpen(false);
                      setBrandMenuOpen(false);
                    }
                  }}
                  onKeyDown={isProducts ? handleProductsKeyDown : isBrands ? handleBrandsKeyDown : undefined}
                  onClick={() => {
                    setMegaMenuOpen(false);
                    setBrandMenuOpen(false);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`navbar-nav-link ${navLinkClass}${active ? " navbar-nav-link-active" : ""}`}
                >
                  <span className="navbar-nav-label">
                    <span>{item.label}</span>
                    <span className="navbar-nav-label-reserve" aria-hidden="true">{item.label}</span>
                  </span>
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5" onMouseEnter={() => { setMegaMenuOpen(false); setBrandMenuOpen(false); }}>
          <button type="button" aria-label={t.nav.language} onClick={() => switchLanguage(isMn ? "en" : "mn")} className={`${utilityButtonClass} navbar-icon-language`}>
            <Globe size={18} />
          </button>
          <button type="button" aria-label={t.nav.cart} className={`${utilityButtonClass} navbar-icon-cart relative`} onClick={() => setCartDrawerOpen(true)}>
            <ShoppingCart size={18} />
            {cartCount > 0 ? <span className="navbar-cart-badge">{cartCount > 99 ? "99+" : cartCount}</span> : null}
          </button>
          <NavbarProductSearch products={searchProducts} />
          <Link href={user ? "/profile" : "/login"} aria-label={t.nav.login} className={`${utilityButtonClass} navbar-icon-account`}>
            <UserRound size={18} />
          </Link>
          <button type="button" aria-label="Open menu" onClick={() => setMobileOpen((value) => !value)} className={mobileButtonClass}>
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {activeMegaCategoryData ? (
        <div
          id="robotmall-mega-menu"
          className="robotmall-mega-menu hidden xl:block"
          data-open={megaMenuOpen ? "true" : "false"}
          aria-label={t.nav.equipment}
          aria-hidden={!megaMenuOpen}
          inert={megaMenuOpen ? undefined : true}
        >
          <div className="robotmall-mega-menu-inner">
            <div className="mega-menu-categories" role="tablist" aria-orientation="vertical">
              {megaMenu.categories.map((category, index) => {
                const selected = category.key === activeMegaCategoryData.key;

                return (
                  <button
                    key={category.key}
                    type="button"
                    role="tab"
                    className="mega-menu-category"
                    data-active={selected ? "true" : undefined}
                    aria-selected={selected}
                    aria-controls="mega-menu-products"
                    tabIndex={selected ? 0 : -1}
                    onMouseEnter={() => setActiveMegaCategory(category.key)}
                    onFocus={() => setActiveMegaCategory(category.key)}
                    onKeyDown={(event) => handleCategoryKeyDown(event, index)}
                  >
                    <span>{category.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              key={activeMegaCategoryData.key}
              id="mega-menu-products"
              className="mega-menu-products-panel"
              role="tabpanel"
            >
              <div className="mega-menu-products-grid">
                {activeMegaCategoryData.products.map((product) => (
                  <Link
                    key={product._id}
                    href={product.href}
                    className="mega-menu-product-card"
                    onClick={() => setMegaMenuOpen(false)}
                  >
                    <span className="mega-menu-product-image">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(min-width: 1536px) 180px, 15vw"
                        className="object-contain"
                      />
                    </span>
                    <span className="mega-menu-product-name">{product.name}</span>
                  </Link>
                ))}
              </div>

              <div className="mega-menu-footer-links">
                <Link href={activeMegaCategoryData.href} onClick={() => setMegaMenuOpen(false)}>
                  {megaMenu.viewCategoryLabel}
                </Link>
                <Link href="/products" onClick={() => setMegaMenuOpen(false)}>
                  {megaMenu.allProductsLabel}
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {megaMenu.brands.length ? (
        <div
          id="robotmall-brand-menu"
          className="robotmall-brand-menu hidden xl:block"
          data-open={brandMenuOpen ? "true" : "false"}
          aria-label={isMn ? "Брэндүүд" : "Brands"}
          aria-hidden={!brandMenuOpen}
          inert={brandMenuOpen ? undefined : true}
        >
          <div className="robotmall-brand-menu-inner">
            <div className="mega-menu-brands-grid">
              {megaMenu.brands.map((brand) => (
                <Link
                  key={brand.name}
                  href={brand.href}
                  className="mega-menu-product-card mega-menu-brand-card"
                  onClick={() => setBrandMenuOpen(false)}
                >
                  <span className="mega-menu-brand-image">
                    <Image src={brand.image} alt={`${brand.name} logo`} fill sizes="(min-width: 1536px) 180px, 15vw" className="object-contain" />
                  </span>
                  <span className="mega-menu-product-name">{brand.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div data-open={mobileOpen ? "true" : "false"} className={"navbar-mobile-panel overflow-hidden border-t bg-white transition-all duration-300 xl:hidden " + (mobileOpen ? "max-h-[760px] opacity-100" : "max-h-0 opacity-0")}>
        <div className="container space-y-2 py-4">
          {navItems.map((item) => {
            const active = item.menu !== "brands" && isActive(item.href);

            if (!item.menu) {
              return (
                <Link key={`${item.href}-${item.label}`} onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} className={`navbar-mobile-nav-link block px-4 py-3 font-normal${active ? " navbar-mobile-nav-link-active" : ""}`} href={item.href}>
                  {item.label}
                </Link>
              );
            }

            const isProducts = item.menu === "products";
            const mobileMenuOpen = isProducts ? mobileProductsOpen : mobileBrandsOpen;
            const mobileMenuId = isProducts ? "mobile-product-categories" : "mobile-brand-list";

            return (
              <div key={`${item.href}-${item.menu}`} className="mobile-products-navigation">
                <div className="flex items-center">
                  <Link onClick={() => setMobileOpen(false)} aria-current={active ? "page" : undefined} className={`navbar-mobile-nav-link min-w-0 flex-1 px-4 py-3 font-normal${active ? " navbar-mobile-nav-link-active" : ""}`} href={item.href}>
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    className="mobile-products-toggle"
                    aria-label={item.label}
                    aria-expanded={mobileMenuOpen}
                    aria-controls={mobileMenuId}
                    onClick={() => {
                      if (isProducts) {
                        setMobileProductsOpen((open) => !open);
                        setMobileBrandsOpen(false);
                      } else {
                        setMobileBrandsOpen((open) => !open);
                        setMobileProductsOpen(false);
                      }
                    }}
                  >
                    <ChevronDown aria-hidden="true" size={18} className={mobileMenuOpen ? "rotate-180" : ""} />
                  </button>
                </div>
                <div id={mobileMenuId} className={`mobile-product-categories${isProducts ? "" : " mobile-brand-list"}`} data-open={mobileMenuOpen ? "true" : "false"}>
                  {isProducts ? megaMenu.categories.map((category) => (
                    <Link key={category.key} href={category.href} className="mobile-product-category-link" onClick={() => { setMobileOpen(false); setMobileProductsOpen(false); }}>
                      {category.label}
                    </Link>
                  )) : megaMenu.brands.map((brand) => (
                    <Link key={brand.name} href={brand.href} className="mobile-brand-link" onClick={() => { setMobileOpen(false); setMobileBrandsOpen(false); }}>
                      <span className="mobile-brand-logo"><Image src={brand.image} alt="" fill sizes="44px" className="object-contain" /></span>
                      <span>{brand.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
          <MobileUtilityLinks onNavigate={() => setMobileOpen(false)} />
        </div>
      </div>
    </header>
  );
}
