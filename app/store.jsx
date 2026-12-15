"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  UserRound,
  X,
  ArrowRight,
} from "lucide-react";
import { find, pages } from "./catalog";
const Context = createContext(null);
export const useStore = () => useContext(Context);
const empty = { bag: [], wishlist: [], orders: [], profile: {} };
export function Store({ children }) {
  const [data, set] = useState(empty);
  const [ready, setReady] = useState(false);
  const [error, warn] = useState(false);
  useEffect(() => {
    try {
      const old = JSON.parse(
        localStorage.getItem("openloop-store") || "null",
      ) || {
        ...empty,
        bag: JSON.parse(localStorage.getItem("openloop-bag") || "[]"),
      };
      set({
        ...old,
        bag: old.bag
          .filter((p) => find(p.image)?.sizes.includes(p.size))
          .map((p) => ({ ...find(p.image), size: p.size })),
      });
    } catch {
      warn(true);
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("openloop-store", JSON.stringify(data));
      } catch {
        warn(true);
      }
  }, [ready, data]);
  function update(changes) {
    set((prev) => ({ ...prev, ...changes }));
  }
  return (
    <Context.Provider value={{ ...data, update, ready, error }}>
      {children}
    </Context.Provider>
  );
}
export function Header({ home = false }) {
  const { bag, wishlist } = useStore();
  const menu = useRef(null);
  const path = usePathname();
  useEffect(() => {
    menu.current.close();
  }, [path]);
  return (
    <>
      <header className={home ? "" : "bar"}>
        <button
          className="menu"
          aria-label="Menu"
          onClick={() => menu.current.showModal()}
        >
          <span />
          <b>Menu</b>
        </button>
        <Link href="/" className="brand">
          OPENLOOP
        </Link>
        <nav>
          <Link href="/search" aria-label="Search">
            <Search />
          </Link>
          {!home && (
            <>
              <Link href="/account" aria-label="My account" className="desktop">
                <UserRound />
              </Link>
              <Link href="/wishlist" aria-label="Wishlist">
                <Heart fill={wishlist.length ? "currentColor" : "none"} />
              </Link>
            </>
          )}
          <Link href="/bag" aria-label={"Bag, " + bag.length + " items"}>
            <ShoppingBag />
            {bag.length > 0 && <small>{bag.length}</small>}
          </Link>
        </nav>
      </header>
      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(e) => {
          if (e.clientX < menu.current.getBoundingClientRect().left)
            menu.current.close();
        }}
      >
        <div className="top">
          <h2>Menu</h2>
          <button aria-label="Close" onClick={() => menu.current.close()}>
            <X />
          </button>
        </div>
        {[
          "",
          "collection",
          "search",
          "wishlist",
          "bag",
          "account",
          "orders",
          "help",
        ].map((key) => (
          <Link
            className="link"
            key={key}
            href={"/" + key}
            onClick={() => menu.current.close()}
          >
            {pages[key] || "Home"}
            <ArrowRight />
          </Link>
        ))}
      </dialog>
    </>
  );
}
