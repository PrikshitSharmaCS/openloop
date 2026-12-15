"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, ShoppingBag, Heart, UserRound, X, ArrowUpRight } from "lucide-react";
import { pages, sections, products, money } from "./catalog";
import { listProducts } from "./commerce.mjs";
import { Photo } from "./photo";
import { useStore } from "./store";

function SearchBar({ close }) {
  const [query, setQuery] = useState("");
  const input = useRef(null);
  const results = useRef(null);
  const term = query.trim();
  const matches = term ? listProducts(products, { query }) : [];

  useEffect(() => { input.current.focus({ preventScroll: true }); }, []);

  function move(event) {
    if (!["ArrowDown", "ArrowUp", "Enter"].includes(event.key) || event.nativeEvent.isComposing) return;
    const links = Array.from(results.current.querySelectorAll("a"));
    const current = links.indexOf(event.target);
    if (event.target !== input.current && (current === -1 || event.key === "Enter")) return;
    event.preventDefault();
    const index = event.key === "ArrowUp" ? current - 1 : current + 1;
    (links[index] || input.current).focus();
  }

  return (
    <div className="searchBar" role="search" onKeyDown={move}>
      <div className="searchLine">
        <Search size={19} aria-hidden="true" />
        <input
          ref={input} type="search" autoComplete="off" aria-label="Search products"
          value={query} placeholder="Search styles or colours"
          onChange={(event) => {
            setQuery(event.target.value);
            results.current.scrollTop = 0;
          }}
        />
        <button aria-label="Close search" onClick={close}><X size={20} /></button>
      </div>
      <div ref={results} className="searchHits">
        <div role="status" className={term && !matches.length ? "noMatches" : "srOnly"}>
          {term && (matches.length ? matches.length + " results" : "No matches. Try linen, leather or ivory.")}
        </div>
        {matches.map((p) => (
          <Link key={p.image} href={"/product/" + p.image} onClick={close}>
            <Photo p={p} variant="thumbnail" />
            <span>{p.name} <small>{p.color}</small></span>
            <span>{money(p.price)}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function Brand({ onNavigate }) {
  const path = usePathname();
  return (
    <Link className="brand" href="/" onClick={() => {
      onNavigate?.();
      if (path === "/") window.scrollTo({ top: 0, behavior: "instant" });
    }}>
      OPENLOOP
    </Link>
  );
}

export function Header() {
  const { bag, wishlist, error, panel } = useStore();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const header = useRef(null);

  // Keep old /search bookmarks usable, without navigating there from the store.
  useEffect(() => { setOpen(path === "/search"); }, [path]);
  useEffect(() => { if (panel) setOpen(false); }, [panel]);
  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!header.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  function close() {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <header ref={header} className="masthead" onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}>
        <div className="bar">
          <nav className="categories" aria-label="Collections">
            {sections.map(({ label, href }) => (
              <Link key={href} href={href} onClick={() => setOpen(false)}
                aria-current={path === href ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <Brand onNavigate={() => setOpen(false)} />
          <nav aria-label="Shopping" className="tools" onClick={(e) => { if (e.target.closest("a")) setOpen(false); }}>
            <button ref={button} aria-label="Search" title="Search" aria-controls="store-search"
              aria-expanded={open} onClick={() => setOpen(!open)}>
              <Search />
            </button>
            <Link href="/account" aria-label="My account" title="My account"><UserRound /></Link>
            <Link href="/wishlist" aria-label="Wishlist" title="Wishlist">
              <Heart fill={wishlist.length ? "currentColor" : "none"} />
            </Link>
            <Link href="/bag" aria-label={"Bag, " + bag.length + " items"} title="Shopping bag">
              <ShoppingBag />{bag.length > 0 && <span className="badge">{bag.length}</span>}
            </Link>
          </nav>
        </div>
        <div id="store-search">{open && <SearchBar close={close} />}</div>
      </header>
      {error && <p className="warning" role="alert">Browser storage unavailable. Changes may be lost on refresh.</p>}
    </>
  );
}

export function StoreFooter() {
  return (
    <footer className="bottom">
      <Brand />
      {["account", "orders", "help", "privacy", "terms"].map((key) => (
        <Link key={key} href={"/" + key}>{pages[key]}</Link>
      ))}
    </footer>
  );
}
