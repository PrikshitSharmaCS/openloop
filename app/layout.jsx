import { Store } from "./store";
import "@fontsource-variable/manrope";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import "./shop.css";

export const metadata = {
  title: "OpenLoop — The Collection",
  description: "Explore the OpenLoop fashion edit.",
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Store>{children}</Store>
      </body>
    </html>
  );
}
