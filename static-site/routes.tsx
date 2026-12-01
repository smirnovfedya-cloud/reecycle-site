import Home from "../app/page";
import { AboutPage, ServicePage } from "../app/ServicePages";
import WorkshopsPage from "../app/WorkshopsPage";
import { SolutionPage, findSolution } from "../app/SolutionPages";
import { ProductDetailPage, findProduct } from "../app/ProductCatalog";
import { ProductCasePage, findProductCase } from "../app/ProductCases";

export function isMarketingRoute(route: string) {
  return ["home", "recycling", "consulting", "products", "workshops", "about"].includes(route) || Boolean(findSolution(route)) || Boolean(findProduct(route)) || Boolean(findProductCase(route));
}

export function MarketingPage({ route }: { route: string }) {
  if (route === "recycling" || route === "consulting" || route === "products") return <ServicePage type={route} />;
  if (route === "workshops") return <WorkshopsPage />;
  if (route === "about") return <AboutPage />;
  if (findProduct(route)) return <ProductDetailPage slug={route} />;
  if (findProductCase(route)) return <ProductCasePage slug={route} />;
  if (findSolution(route)) return <SolutionPage slug={route} />;
  return <Home />;
}
