import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  getPageMeta,
} from "../data/pageMeta.js";
import { pageJsonLd } from "../data/structuredData.js";

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(attrs.tag || "meta");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => {
    if (key !== "tag") el.setAttribute(key, value);
  });
}

function upsertJsonLd(graphs) {
  let el = document.head.querySelector("#ll-structured-data");
  if (!el) {
    el = document.createElement("script");
    el.id = "ll-structured-data";
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(graphs.length === 1 ? graphs[0] : graphs);
}

export function PageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = getPageMeta(pathname);
    const path = pathname.replace(/\/+$/, "") || "/";
    const url = `${SITE_URL}${path === "/" ? "/" : path}`;
    const image = meta.image || DEFAULT_OG_IMAGE;
    const type = meta.type || "website";

    document.title = meta.title;
    upsertMeta('meta[name="description"]', {
      name: "description",
      content: meta.description,
    });
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: meta.title,
    });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: meta.description,
    });
    upsertMeta('meta[property="og:type"]', {
      property: "og:type",
      content: type,
    });
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: url,
    });
    upsertMeta('meta[property="og:image"]', {
      property: "og:image",
      content: image,
    });
    upsertMeta('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: SITE_NAME,
    });
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: meta.title,
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: meta.description,
    });
    upsertMeta('meta[name="twitter:image"]', {
      name: "twitter:image",
      content: image,
    });
    upsertMeta('link[rel="canonical"]', {
      tag: "link",
      rel: "canonical",
      href: url,
    });
    upsertJsonLd(pageJsonLd(pathname));
  }, [pathname]);

  return null;
}
