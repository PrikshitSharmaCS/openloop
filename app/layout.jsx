import { Store } from "./store";
import { Header, StoreFooter } from "./navigation";
import { CartPanel } from "./purchase";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import "./shop.css";
import "./purchase.css";

export const metadata = {
  title: "OpenLoop — The Collection",
  description: "Explore the OpenLoop fashion edit.",
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Store>
          <a className="skip" href="#content">Skip to content</a>
          <Header />
          <main id="content" tabIndex={-1}>{children}</main>
          <StoreFooter />
          <CartPanel />
        </Store>
      </body>
    </html>
  );
}
