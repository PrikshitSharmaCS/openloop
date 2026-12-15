import Image from "next/image";

// The last three photos share one 3-panel source. Each frame clips its own panel.
const widths = {
  thumbnail: ["96px", "288px"],
  detail: ["(max-width: 850px) 94vw, 48vw", "(max-width: 850px) 282vw, 144vw"],
  card: ["(max-width: 650px) 66vw, (max-width: 960px) 44vw, 31vw",
    "(max-width: 650px) 198vw, (max-width: 960px) 132vw, 93vw"],
};

export function Photo({ p, variant = "card" }) {
  const strip = Number.isInteger(p.panel);
  return (
    <div className="art">
      <div className="artFrame" style={strip ? { width: "300%", left: -100 * p.panel + "%" } : undefined}>
        <Image
          fill
          src={strip ? "/edit.png" : "/" + p.image + ".png"}
          sizes={widths[variant][strip ? 1 : 0]}
          loading={variant === "detail" ? "eager" : "lazy"}
          alt={variant === "detail" ? p.name + " in " + p.color : ""}
          style={{ objectFit: "cover", objectPosition: strip ? "50% 35%" : "20% center" }}
        />
      </div>
    </div>
  );
}
