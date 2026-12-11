import type { CostEstimate, SearchInput } from "@/lib/types";

const GOOGLE_TEXT_SEARCH_PRO_PER_1000 = 32;
const GOOGLE_PLACE_DETAILS_ESSENTIALS_PER_1000 = 5;

export function estimateSearchCost(input: SearchInput): CostEstimate {
  const requested = Math.max(1, Math.min(300, input.requestedLimit));
  const searchEvents = Math.max(1, Math.ceil(requested / 20));
  const detailsEvents = requested;
  const estimatedUsd =
    (searchEvents * GOOGLE_TEXT_SEARCH_PRO_PER_1000) / 1000 +
    (detailsEvents * GOOGLE_PLACE_DETAILS_ESSENTIALS_PER_1000) / 1000;

  return {
    searchEvents,
    detailsEvents,
    estimatedUsd: Number(estimatedUsd.toFixed(2)),
    notes: [
      "Estimativa baseada em Text Search Pro e Place Details Essentials.",
      "Campos Pro, Enterprise, fotos, avaliacoes e provedores B2B podem alterar o custo.",
      "O sistema deve recalcular usando as SKUs realmente chamadas antes da execucao."
    ]
  };
}

export function formatCurrency(value: number, currency = "USD") {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(value);
}
