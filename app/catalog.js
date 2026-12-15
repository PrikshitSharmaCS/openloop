export const looks = [
  {
    image: "leather",
    name: "Leather Bomber",
    color: "Oxblood",
    price: 8990,
    quote: ["Wear what", "moves you."],
  },
  {
    image: "knit",
    name: "Cable Knit Sweater",
    color: "Ivory",
    price: 3990,
    quote: ["Find your", "softer side."],
  },
  {
    image: "dress",
    name: "Chiffon Dress",
    color: "Poppy",
    price: 5490,
    quote: ["Leave a little", "to the wind."],
  },
];
export const money = (price) => "₹" + price.toLocaleString("en-IN");

const edit = [
  { image: "linen", name: "Linen Shirt", price: 2990, color: "Sage", panel: 0 },
  {
    image: "crescent",
    name: "Crescent Bag",
    price: 4490,
    color: "Espresso",
    panel: 1,
  },
  {
    image: "blazer",
    name: "Relaxed Blazer",
    price: 6490,
    color: "Sand",
    panel: 2,
  },
];
const details = [
  [
    "Women",
    "Oversized leather with a high collar and dropped shoulders.",
    "Specialist leather cleaning only.",
  ],
  [
    "Men",
    "A soft wool blend with a chunky cable stitch and a relaxed fit.",
    "Hand wash cold and dry flat.",
  ],
  [
    "Women",
    "A flowing, lined chiffon dress with a draped neckline.",
    "Dry clean only.",
  ],
  [
    "Men",
    "An airy linen button-up with a straight hem.",
    "Cold wash with similar colours.",
  ],
  [
    "Accessories",
    "A curved leather shoulder bag with a zip closure and brass hardware.",
    "Wipe with a dry cloth.",
  ],
  [
    "Women",
    "A single-breasted linen blend with a loose, tailored fit.",
    "Dry clean only.",
  ],
];
export const sizes = ["XS", "S", "M", "L", "XL"];
export const products = [...looks, ...edit].map((p, i) => ({
  ...p,
  category: details[i][0],
  description: details[i][1],
  care: details[i][2],
  sizes: i === 4 ? ["One size"] : i === 1 ? sizes.slice(1) : sizes,
}));
export const find = (id) => products.find((p) => p.image === id);
export const pages = {
  collection: "Collection",
  search: "Collection",
  wishlist: "Wishlist",
  bag: "Shopping bag",
  checkout: "Checkout",
  account: "My account",
  orders: "Orders & returns",
  help: "Customer care",
  privacy: "Privacy",
  terms: "Terms",
};

export const sections = [
  { label: "Shop all", href: "/collection" },
  ...["Women", "Men", "Accessories"].map((label) => ({
    label,
    href: "/collection/" + label.toLowerCase(),
  })),
];

export function categoryFor(pathname) {
  return sections.slice(1).find((entry) => entry.href === pathname)?.label;
}
