import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Points <link rel="canonical"> at the current page. The site is served on more
 * than one domain and index.html is shared by every route, so a tag written
 * there would name one domain's home page on every page of both.
 */
export default function CanonicalLink() {
  const { pathname } = useLocation();

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = window.location.origin + (pathname.replace(/\/+$/, "") || "/");
  }, [pathname]);

  return null;
}
