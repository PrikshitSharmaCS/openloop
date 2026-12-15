"use client";

import { useState, useRef, useEffect } from "react";
import { HomeEdit } from "./shop";
import { ArrowDown, ArrowRight, ArrowLeft } from "lucide-react";
import { looks } from "./catalog";
import { Header } from "./store";
import Link from "next/link";
export default function Home() {
  const [index, setIndex] = useState(0);
  const touch = useRef(0);
  const look = looks[index];
  const move = (delta) =>
    setIndex((i) => (i + delta + looks.length) % looks.length);

  useEffect(() => {
    function arrows(e) {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", arrows);
    return () => window.removeEventListener("keydown", arrows);
  }, []);

  return (
    <>
      <main
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const distance = touch.current - e.changedTouches[0].clientX;
          if (Math.abs(distance) > 65) move(Math.sign(distance));
        }}
      >
        {looks.map((p, i) => (
          <img
            key={p.image}
            className={"photo " + (i === index ? "active" : "")}
            src={"/" + p.image + ".png"}
            alt=""
            fetchPriority={i === 0 ? "high" : "low"}
          />
        ))}
        <Header home />{" "}
        <section aria-live="polite">
          <h1 key={index}>
            “{look.quote[0]}
            <br />
            <em>{look.quote[1]}”</em>
          </h1>
          <Link className="explore" href="/collection">
            Explore collection <ArrowRight size={24} />
          </Link>
        </section>
        <footer>
          <div className="count">
            0{index + 1}
            <span>
              <i style={{ transform: "translateX(" + index * 100 + "%)" }} />
            </span>
            03
          </div>
          <a className="scrollCue" href="#edit" aria-label="Scroll to the edit">
            <ArrowDown />
          </a>
          <div className="controls">
            <button aria-label="Previous look" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next look" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        </footer>
      </main>
      <HomeEdit />
    </>
  );
}
