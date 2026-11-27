import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { MarketingPage } from "./routes";
import "../app/globals.css";

function mountPage(root: HTMLElement) {
  const prerenderedRoute = root.dataset.reeRoute;
  const segments = window.location.pathname.split("/").filter(Boolean);
  const route = prerenderedRoute ?? (segments.at(-1) === "index.html" ? segments.at(-2) || "home" : segments.at(-1) || "home");
  const page = <React.StrictMode><MarketingPage route={route} /></React.StrictMode>;
  if (prerenderedRoute) {
    hydrateRoot(root, page);
  } else {
    createRoot(root).render(page);
  }
}

const root = document.getElementById("root");
if (root) mountPage(root);
