import { renderToString } from "react-dom/server";
import { isMarketingRoute, MarketingPage } from "./routes";

export function renderMarketingPage(route: string) {
  if (!isMarketingRoute(route)) throw new Error(`Unknown marketing route: ${route}`);
  return renderToString(<MarketingPage route={route} />);
}
