"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Search, ArrowUpRight, Plus, Minus, Trash2 } from "lucide-react";
import { Header, useStore } from "./store";
import { find, products, pages, sizes, money, total } from "./catalog";
import { Account, Checkout, Orders, Info } from "./service";

export function Photo({ p }) {
  return (
    <div
      className="art"
      role="img"
      aria-label={p.name + " in " + p.color}
      style={
        p.panel === undefined
          ? { backgroundImage: "url(/" + p.image + ".png)" }
          : {
              backgroundImage: "url(/edit.png)",
              backgroundSize: "301% auto",
              backgroundPosition: p.panel * 50 + "% 35%",
            }
      }
    />
  );
}
function Save({ p }) {
  const { wishlist, update } = useStore();
  const saved = wishlist.includes(p.image);
  return (
    <button
      type="button"
      className="save"
      aria-label={(saved ? "Unsave " : "Save ") + p.name}
      aria-pressed={saved}
      onClick={() =>
        update({
          wishlist: saved
            ? wishlist.filter((id) => id !== p.image)
            : [...wishlist, p.image],
        })
      }
    >
      <Heart size={21} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
function Grid({ items }) {
  return (
    <div className="grid">
      {items.map((p) => (
        <article key={p.image}>
          <Link href={"/product/" + p.image}>
            <Photo p={p} />
            <div className="caption">
              <strong>{p.name}</strong>
              {money(p.price)}
            </div>
            <span>{p.color}</span>
          </Link>
          <Save p={p} />
        </article>
      ))}
    </div>
  );
}
export function Empty({ children }) {
  return (
    <div className="empty">
      <h3>{children}</h3>
      <Link className="solid" href="/collection">
        Explore collection
      </Link>
    </div>
  );
}
function Listing({ page }) {
  const { wishlist } = useStore();
  const [q, query] = useState("");
  const [category, choose] = useState("All");
  const [sort, order] = useState("");
  const [size, select] = useState("");
  const items = products.filter(
    (p) =>
      (page !== "wishlist" || wishlist.includes(p.image)) &&
      (category === "All" || category === p.category) &&
      (!size || p.sizes.includes(size)) &&
      q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((word) =>
          [p.name, p.color, p.category, p.description]
            .join(" ")
            .toLowerCase()
            .includes(word),
        ),
  );
  if (sort)
    items.sort((a, b) =>
      sort === "low" ? a.price - b.price : b.price - a.price,
    );
  if (page === "wishlist" && !wishlist.length)
    return <Empty>Your wishlist is empty</Empty>;
  return (
    <>
      {page === "search" && (
        <label className="search">
          <Search />
          <input
            type="search"
            autoFocus
            value={q}
            placeholder="Search by product, material or colour"
            aria-label="Search products"
            onChange={(e) => query(e.target.value)}
          />
        </label>
      )}
      <div className="filters">
        <div>
          {["All", "Women", "Men", "Accessories"].map((c) => (
            <button
              key={c}
              aria-pressed={c === category}
              onClick={() => choose(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div>
          <span>
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </span>
          <select
            aria-label="Size filter"
            value={size}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">All sizes</option>
            {[...sizes, "One size"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            <option value="">Featured</option>
            <option value="low">Price ↑</option>
            <option value="high">Price ↓</option>
          </select>
        </div>
      </div>
      {items.length ? (
        <Grid items={items} />
      ) : (
        <div className="empty">
          <h3>No pieces match</h3>
          <button
            className="solid"
            onClick={() => {
              query("");
              choose("All");
              select("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
function Product({ p }) {
  const { bag, update } = useStore();
  const [size, select] = useState(p.sizes.length === 1 ? p.sizes[0] : "");
  const router = useRouter();
  return (
    <>
      <Link className="back" href="/collection">
        ← Collection
      </Link>
      <div className="pair product">
        <Photo p={p} />
        <div>
          <div className="eyebrow">
            {p.category} / {p.color}
          </div>
          <h1>{p.name}</h1>
          <strong>{money(p.price)}</strong>
          <p>{p.description}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update({ bag: [...bag, { ...p, size }] });
              router.push("/bag");
            }}
          >
            <div className="sizes">
              {p.sizes.map((s) => (
                <label key={s}>
                  <input
                    type="radio"
                    name="size"
                    value={s}
                    required
                    checked={size === s}
                    onChange={() => select(s)}
                  />
                  {s}
                </label>
              ))}
            </div>
            <div className="buy">
              <button className="solid">Add to bag</button>
              <span>
                <Save p={p} />
              </span>
            </div>
          </form>
          {p.sizes.length > 1 && (
            <details>
              <summary>Size guide</summary>Body chest circumference in cm
              {sizes.map((s, i) => (
                <p key={s}>
                  {s}　{80 + i * 6}–{85 + i * 6} cm
                </p>
              ))}
            </details>
          )}
          <details>
            <summary>Care</summary>
            {p.care}
          </details>
          <details>
            <summary>Delivery & returns</summary>Standard delivery takes 4–7
            days. <Link href="/help">View sample policies →</Link>
          </details>
        </div>
      </div>
      <h3>More from the collection</h3>
      <Grid items={products.filter((other) => other !== p).slice(0, 3)} />
    </>
  );
}
export function Lines({ items, edit = false }) {
  const { update } = useStore();
  const groups = new Map();
  items.forEach((p, i) => {
    const key = p.image + p.size;
    if (!groups.has(key)) groups.set(key, { p, i, count: 0 });
    groups.get(key).count++;
  });
  return [...groups].map(([key, { p, i, count }]) => (
    <div className="line" key={key}>
      <Link href={"/product/" + p.image}>
        <Photo p={p} />
      </Link>
      <div>
        <strong>{p.name}</strong>
        <p>
          {p.color} · {p.size}
        </p>
        {edit ? (
          <div className="qty">
            <button
              aria-label="Decrease quantity"
              disabled={count === 1}
              onClick={() => update({ bag: items.filter((_, j) => j !== i) })}
            >
              <Minus size={15} />
            </button>
            {count}
            <button
              aria-label="Increase quantity"
              onClick={() => update({ bag: [...items, p] })}
            >
              <Plus size={15} />
            </button>
            <button
              aria-label={"Remove " + p.name}
              onClick={() =>
                update({ bag: items.filter((x) => x.image + x.size !== key) })
              }
            >
              <Trash2 size={16} />
            </button>
          </div>
        ) : (
          "Qty " + count
        )}
      </div>
      <div>
        {money(count * p.price)}
        {edit && <Save p={p} />}
      </div>
    </div>
  ));
}
function Bag() {
  const { bag } = useStore();
  return bag.length ? (
    <div className="pair">
      <div>
        <Lines items={bag} edit />
        <Link className="back" href="/collection">
          ← Continue shopping
        </Link>
      </div>
      <aside>
        <h3>Order summary</h3>
        <p>{bag.length} items</p>
        <p>Standard delivery included</p>
        <strong>Subtotal　{money(total(bag))}</strong>
        <Link href="/checkout" className="solid">
          Checkout <ArrowUpRight size={18} />
        </Link>
      </aside>
    </div>
  ) : (
    <Empty>Your bag is empty</Empty>
  );
}
export default function Shop({ page, id }) {
  const { ready, error } = useStore();
  const content = {
    product: <Product p={find(id)} />,
    bag: <Bag />,
    checkout: <Checkout />,
    orders: <Orders />,
    account: <Account />,
  };
  return (
    <div className="shop">
      <Header />
      <div role="main" className="wrap">
        {error && (
          <p role="alert">
            Browser storage unavailable. Changes may be lost on refresh.
          </p>
        )}
        {page !== "product" && <h1>{pages[page]}</h1>}
        {!ready ? (
          <p>Loading…</p>
        ) : (
          content[page] ||
          (["collection", "search", "wishlist"].includes(page) ? (
            <Listing page={page} />
          ) : (
            <Info page={page} />
          ))
        )}
      </div>
      <StoreFooter />
    </div>
  );
}

function StoreFooter() {
  return (
    <div className="bottom">
      <Link href="/">OPENLOOP</Link>
      {["account", "orders", "help", "privacy", "terms"].map((k) => (
        <Link key={k} href={"/" + k}>
          {pages[k]}
        </Link>
      ))}
    </div>
  );
}
export function HomeEdit() {
  return (
    <div className="shop" id="edit">
      <div className="wrap">
        <div className="editTitle">
          <h2>The edit</h2>
          <Link href="/collection">Shop all →</Link>
        </div>
        <Grid items={products} />
      </div>
      <StoreFooter />
    </div>
  );
}
