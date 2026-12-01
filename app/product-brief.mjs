export function createProductBriefUrl(contactHref, fields) {
  const value = (key, fallback = "") => String(fields[key] || fallback).trim();
  const message = [
    "Hi REE, I would like to discuss a recycled-plastic product.",
    `Starting point: ${value("product", "Custom project")}`,
    `Name: ${value("name")}`,
    `Work email: ${value("email")}`,
    `Company: ${value("company", "Not specified")}`,
    `Quantity: ${value("quantity", "To discuss")}`,
    `Brief: ${value("brief")}`,
  ].join("\n");
  const url = new URL(contactHref);
  url.searchParams.set("text", message);
  return url.toString();
}
