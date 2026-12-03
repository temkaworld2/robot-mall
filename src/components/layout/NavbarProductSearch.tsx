"use client";

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useLocale } from "next-intl";
import Image from "@/components/common/Image";
import { Link, useRouter } from "@/i18n/routing";
import { formatPrice } from "@/lib/utils";
import { searchProducts, type NavbarSearchProduct } from "@/lib/product-search";

type NavbarProductSearchProps = {
  products: NavbarSearchProduct[];
};

export function NavbarProductSearch({ products }: NavbarProductSearchProps) {
  const locale = useLocale();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const isMn = locale === "mn";
  const suggestions = useMemo(() => searchProducts(products, query).slice(0, 6), [products, query]);
  const copy = {
    label: isMn ? "Бүтээгдэхүүн хайх" : "Search products",
    noResults: isMn ? "Илэрц олдсонгүй" : "No products found",
    viewAll: isMn ? "Бүх үр дүнг харах" : "View all results",
    submit: isMn ? "Хайх" : "Search",
  };

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false);
    }

    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      setActiveIndex(-1);
      triggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  function openSearch() {
    setOpen(true);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(value)}`);
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length) {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      setOpen(false);
      router.push(suggestions[activeIndex].href);
    }
  }

  return (
    <div ref={containerRef} className="navbar-product-search" data-open={open ? "true" : "false"}>
      <button ref={triggerRef} type="button" className="navbar-utility-icon navbar-icon-search" aria-label={copy.label} aria-expanded={open} aria-controls="navbar-product-search-panel" onClick={() => open ? setOpen(false) : openSearch()}>
        {open ? <X size={18} /> : <Search size={18} />}
      </button>

      <div id="navbar-product-search-panel" className="navbar-search-panel" aria-hidden={!open}>
        <form className="navbar-search-form" role="search" onSubmit={submitSearch}>
          <div className="navbar-search-form-inner">
            <Search aria-hidden="true" size={19} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setActiveIndex(-1); }}
              onKeyDown={handleInputKeyDown}
              placeholder="Бүтээгдэхүүн, брэнд, загвар хайх..."
              aria-label={copy.label}
              aria-controls="navbar-search-suggestions"
              aria-activedescendant={activeIndex >= 0 ? `navbar-search-result-${activeIndex}` : undefined}
              autoComplete="off"
            />
            {query ? <button type="button" className="navbar-search-clear" aria-label={isMn ? "Хайлтыг арилгах" : "Clear search"} onClick={() => { setQuery(""); setActiveIndex(-1); inputRef.current?.focus(); }}><X size={17} /></button> : <span />}
            <button type="submit" className="navbar-search-submit">{copy.submit}</button>
          </div>
        </form>

        {query.trim() ? (
          <div id="navbar-search-suggestions" className="navbar-search-suggestions" role="listbox">
            <div className="navbar-search-suggestions-inner">
              {suggestions.length ? suggestions.map((product, index) => (
                <Link
                  id={`navbar-search-result-${index}`}
                  key={product._id}
                  href={product.href}
                  role="option"
                  aria-selected={activeIndex === index}
                  className="navbar-search-suggestion"
                  data-active={activeIndex === index ? "true" : undefined}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => setOpen(false)}
                >
                  <span className="navbar-search-suggestion-image">
                    {product.image ? <Image src={product.image} alt="" fill sizes="56px" className="object-contain p-1.5" /> : <Search size={18} aria-hidden="true" />}
                  </span>
                  <span className="navbar-search-suggestion-copy">
                    <span>{product.name}</span>
                    {product.brand ? <small>{product.brand}</small> : null}
                  </span>
                  {product.unitPrice ? <strong>{formatPrice(product.unitPrice)}</strong> : null}
                </Link>
              )) : <p className="navbar-search-empty">{copy.noResults}</p>}

              {suggestions.length ? <Link href={`/search?q=${encodeURIComponent(query.trim())}`} className="navbar-search-view-all" onClick={() => setOpen(false)}>{copy.viewAll}<span aria-hidden="true">→</span></Link> : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
