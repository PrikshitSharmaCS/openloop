import { products, pages, find } from "../catalog";
import Shop from "../shop";
export const dynamicParams = false;
export function generateStaticParams() {
  return [
    ...Object.keys(pages).map((page) => ({ path: [page] })),
    ...products.map((p) => ({ path: ["product", p.image] })),
  ];
}
export async function generateMetadata({ params }) {
  const [page, id] = (await params).path;
  return { title: (find(id)?.name || pages[page]) + " — OpenLoop" };
}
export default async function Page({ params }) {
  const [page, id] = (await params).path;
  return <Shop key={id || page} page={page} id={id} />;
}
