"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, Heart, UserRound, X, ArrowRight, ArrowUpRight } from "lucide-react";
import { pages, sections, products, money } from "./catalog";
import { listProducts } from "./commerce.mjs";
import { Photo } from "./photo";
import { useStore } from "./store";

function SearchBar({ open, close }) {
  const [query, setQuery] = useState("");
  const input = useRef(null);
  const results = useRef(null);
  const term = query.trim();
  const matches = term ? listProducts(products, { query }) : [];

  // Complete the reset before the first keystroke, even on a rapid reopen.
  useLayoutEffect(() => {
    if (!open) return;
    setQuery("");
    results.current.scrollTop = 0;
    input.current.focus({ preventScroll: true });
  }, [open]);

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

function Brand() {
  const path = usePathname();
  return (
    <Link className="brand" href="/" onClick={() => {
      if (path === "/") window.scrollTo({ top: 0, behavior: "instant" });
    }}>
      OPENLOOP
    </Link>
  );
}

export function Header() {
  const { bag, wishlist, error, panel } = useStore();
  const path = usePathname();
  const [active, setActive] = useState(null);
  const searchOpen = active === "search";
  const menuOpen = active === "menu";
  const searchButton = useRef(null);
  const menuButton = useRef(null);
  const collections = useRef(null);
  const header = useRef(null);

  // Keep old /search bookmarks usable, without navigating there from the store.
  useEffect(() => { setActive(path === "/search" ? "search" : null); }, [path]);
  useEffect(() => { if (panel) setActive(null); }, [panel]);
  useLayoutEffect(() => {
    if (!menuOpen) return;
    collections.current.scrollTop = 0;
    collections.current.querySelector("a").focus({ preventScroll: true });
    // Clear the mobile disclosure when the desktop links take its place.
    function resize() {
      if (!menuButton.current?.getClientRects().length) setActive(null);
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [menuOpen]);
  useEffect(() => {
    if (!active) return;
    function outside(event) {
      if (!header.current?.contains(event.target)) setActive(null);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [active]);

  function close() {
    setActive(null);
    const trigger = menuOpen ? menuButton : searchButton;
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <header ref={header} className="masthead" onKeyDown={(event) => {
        if (active && event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}>
        <div className="bar">
          <nav aria-label="Shopping" className="tools" onClick={(e) => { if (e.target.closest("a")) setActive(null); }}>
            <div className="toolGroup">
              <button className="menuToggle" ref={menuButton} aria-label="Menu" aria-controls="store-menu"
                aria-expanded={menuOpen} onClick={() => setActive(menuOpen ? null : "menu")}>
                {menuOpen ? <X /> : <Menu />}
              </button>
              <button ref={searchButton} aria-label="Search" title="Search" aria-controls="store-search"
                aria-expanded={searchOpen} onClick={() => setActive(searchOpen ? null : "search")}>
                <Search />
              </button>
              <Link className="desktopAccount" href="/account" aria-label="My account" title="My account"><UserRound /></Link>
            </div>
            <Brand />
            <div className="toolGroup">
              <Link href="/wishlist" aria-label="Wishlist" title="Wishlist">
                <Heart fill={wishlist.length ? "currentColor" : "none"} />
              </Link>
              <Link href="/bag" aria-label={"Bag, " + bag.length + " items"} title="Shopping bag">
                <ShoppingBag />{bag.length > 0 && <span className="badge">{bag.length}</span>}
              </Link>
            </div>
          </nav>
          <nav ref={collections} id="store-menu" className="categories" aria-label="Collections" data-open={menuOpen}>
            {sections.map(({ label, href }) => (
              <Link key={href} href={href} onClick={() => setActive(null)}
                aria-current={path === href ? "page" : undefined}>
                {label}<ArrowRight size={17} aria-hidden="true" />
              </Link>
            ))}
            <Link className="menuAccount" href="/account" onClick={() => setActive(null)}
              aria-current={path === "/account" ? "page" : undefined}>
              <UserRound size={17} aria-hidden="true" />My account
            </Link>
          </nav>
        </div>
        <div id="store-search" inert={!searchOpen}>
          <SearchBar open={searchOpen} close={close} />
        </div>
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
