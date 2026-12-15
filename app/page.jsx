"use client";

import { useState, useRef } from "react";
import { ArrowDown, ArrowRight, ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { looks, products } from "./catalog";
import { Rail } from "./rail";

export default function Home() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(0);
  const touch = useRef(null);
  const look = looks[visible];

  function move(delta) {
    setIndex((i) => (i + delta + looks.length) % looks.length);
  }

  function swipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    const dy = start.clientY - end.clientY;
    if (Math.abs(dx) > Math.max(55, 1.5 * Math.abs(dy))) move(Math.sign(dx));
  }

  return (
    <>
      <section
        className="hero" aria-label="Featured looks" aria-roledescription="carousel"
        onTouchStart={(event) => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
        onTouchEnd={swipe}
        onTouchCancel={() => { touch.current = null; }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
      >
        {looks.map((p, i) => (i === index || i === visible) && (
          <Image
            key={p.image} fill sizes="(max-aspect-ratio: 1/1) 125svh, 100vw" loading="eager"
            fetchPriority="high" alt="" src={"/" + p.image + ".png"}
            className={i === visible ? "campaign current" : "campaign"}
            onLoad={() => { if (i === index) setVisible(i); }}
            onError={() => { if (i === index) setIndex(visible); }}
          />
        ))}
        <div className="quote">
          <h1 aria-live="polite" aria-atomic="true">
            <span key={visible}>“{look.quote[0]}<br /><em>{look.quote[1]}”</em></span>
          </h1>
          <Link className="explore" href="/collection">
            Explore collection <ArrowRight size={22} />
          </Link>
        </div>
        <div className="campaignNav">
          <div className="count" aria-label={"Look " + (visible + 1) + " of " + looks.length}>
            0{visible + 1}
            <span><i style={{ transform: "translateX(" + visible * 100 + "%)" }} /></span>
            0{looks.length}
          </div>
          <a className="scrollCue" href="#edit" aria-label="Scroll to the edit"><ArrowDown /></a>
          <div className="direction">
            <button aria-label="Previous look" onClick={() => move(-1)}><ArrowLeft /></button>
            <button aria-label="Next look" onClick={() => move(1)}><ArrowRight /></button>
          </div>
        </div>
      </section>
      <div id="edit" tabIndex={-1}>
        <Rail title="The edit" items={products} shopAll />
      </div>
    </>
  );
}
