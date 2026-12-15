import { products, pages, find, sections, categoryFor } from "../catalog";
import Shop from "../shop";

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...Object.keys(pages).map((page) => ({ path: [page] })),
    ...sections.slice(1).map(({ href }) => ({ path: href.slice(1).split("/") })),
    ...products.map((p) => ({ path: ["product", p.image] })),
  ];
}

export async function generateMetadata({ params }) {
  const { path } = await params;
  const [page, id] = path;
  const title = page === "product" ? find(id).name : categoryFor("/" + path.join("/")) || pages[page];
  return { title: title + " — OpenLoop" };
}

export default async function Page({ params }) {
  const { path } = await params;
  const [page, id] = path;
  return <Shop key={path.join("/")} page={page} id={id} category={categoryFor("/" + path.join("/"))} />;
}
