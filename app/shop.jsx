"use client";

import Link from "next/link";
import { useState } from "react";
import { LayoutGrid, Columns3, ZoomIn, ZoomOut } from "lucide-react";
import { useStore } from "./store";
import { find, products, pages, sizes, money } from "./catalog";
import { listProducts } from "./commerce.mjs";
import { Account, Checkout, Orders, Info } from "./service";
import { Photo } from "./photo";
import { Rail, Grid } from "./rail";
import { Bag, Empty, Purchase } from "./purchase";

function Listing({ page, category }) {
  const { wishlist } = useStore();
  const [sort, order] = useState("");
  const [size, select] = useState("");
  const [rail, setRail] = useState(page !== "wishlist");
  const source = page === "wishlist"
    ? products.filter((p) => wishlist.includes(p.image))
    : products;
  const items = listProducts(source, { category, size, sort });

  if (!source.length) return <Empty>Your wishlist is empty</Empty>;
  return (
    <>
      <div className="filters">
        <span role="status">{items.length} {items.length === 1 ? "piece" : "pieces"}</span>
        <select aria-label="Size filter" value={size} onChange={(e) => select(e.target.value)}>
          <option value="">All sizes</option>
          {[...sizes, "One size"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={(e) => order(e.target.value)}>
          <option value="">Featured</option>
          <option value="low">Price ↑</option>
          <option value="high">Price ↓</option>
        </select>
        <div className="switch" role="group" aria-label="Layout">
          <button type="button" title="Horizontal view" aria-label="Horizontal view" aria-pressed={rail}
            onClick={() => setRail(true)}><Columns3 size={18} /></button>
          <button type="button" title="Grid view" aria-label="Grid view" aria-pressed={!rail}
            onClick={() => setRail(false)}><LayoutGrid size={18} /></button>
        </div>
      </div>
      {!items.length ? (
        <div className="empty">
          <h2>No pieces match this size</h2>
          <button className="solid" onClick={() => select("")}>Clear size filter</button>
        </div>
      ) : rail ? (
        <Rail key={sort + "/" + size} title="Browse pieces" items={items} compact />
      ) : <Grid items={items} />}
    </>
  );
}

function ProductPhoto({ p }) {
  const [zoom, setZoom] = useState(false);

  function position(event) {
    const frame = event.currentTarget;
    const rect = frame.getBoundingClientRect();
    const keyboard = event.type === "click" && event.detail === 0;
    const x = keyboard ? 50 : (event.clientX - rect.left) * 100 / rect.width;
    const y = keyboard ? 50 : (event.clientY - rect.top) * 100 / rect.height;
    frame.parentElement.style.setProperty("--origin", x + "% " + y + "%");
  }

  return (
    <div className="productPhoto" data-zoom={zoom}>
      <Photo p={p} variant="detail" />
      <button
        aria-label="Zoom product photo" aria-pressed={zoom}
        onClick={(event) => { if (!zoom) position(event); setZoom(!zoom); }}
        onPointerMove={(event) => { if (zoom && event.pointerType === "mouse") position(event); }}
        onKeyDown={(event) => { if (event.key === "Escape") setZoom(false); }}
      >
        <span>{zoom ? <ZoomOut size={20} /> : <ZoomIn size={20} />}</span>
      </button>
    </div>
  );
}

function Product({ p }) {
  return (
    <>
      <Link className="back" href="/collection">← Collection</Link>
      <div className="pair product">
        <ProductPhoto p={p} />
        <div className="productInfo">
          <div className="eyebrow">{p.category} / {p.color}</div>
          <h1>{p.name}</h1>
          <strong className="price">{money(p.price)}</strong>
          <p>{p.description}</p>
          <Purchase p={p} />
          <details>
            <summary>Care instructions</summary>
            {p.care}
          </details>
          <details>
            <summary>Delivery & returns</summary>
            Express delivery takes 1–2 days for ₹199. Request a return from your orders after delivery.{" "}
            <Link href="/help">View sample policies →</Link>
          </details>
        </div>
      </div>
      <Rail title="More to explore" items={products.filter((other) => other !== p)} shopAll />
    </>
  );
}

export default function Shop({ page, id, category }) {
  const { ready } = useStore();
  const personal = ["account", "orders", "checkout", "bag", "wishlist"].includes(page);
  const content = {
    product: <Product p={find(id)} />,
    bag: <Bag />,
    checkout: <Checkout />,
    orders: <Orders />,
    account: <Account />,
  };

  return (
    <div className={"wrap route-" + page}>
      {page !== "product" && <h1>{category || pages[page]}</h1>}
      {personal && !ready ? <p role="status">Loading…</p> : (
        content[page] || (["collection", "search", "wishlist"].includes(page)
          ? <Listing page={page} category={category} />
          : <Info page={page} />)
      )}
    </div>
  );
}
