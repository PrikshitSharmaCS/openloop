import Image from "next/image";

// The last three photos share one 3-panel source. Each frame clips its own panel.
// Cover-cropping the landscape campaigns into portraits also needs pixels outside the frame.
const widths = {
  thumbnail: ["210px", "288px"],
  detail: ["(max-width: 850px) 188vw, 100vw", "(max-width: 850px) 282vw, 144vw"],
  card: ["(max-width: 650px) 140vw, (max-width: 980px) 90vw, 64vw",
    "(max-width: 650px) 198vw, (max-width: 980px) 132vw, 93vw"],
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
