import type {
  BudgetGuard,
  DetailsInput,
  ProviderAdapter,
  ProviderSearchResult
} from "@/lib/contracts";
import { estimateSearchCost } from "@/lib/costs";
import type { Company, SearchInput } from "@/lib/types";

type GooglePlaceSearchResponse = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
  primaryTypeDisplayName?: { text?: string };
  location?: { latitude?: number; longitude?: number };
  rating?: number;
  userRatingCount?: number;
};

export class GooglePlacesAdapter implements ProviderAdapter {
  id = "google-places";
  label = "Google Places API";

  async estimateCost(input: SearchInput) {
    return estimateSearchCost(input);
  }

  async *search(input: SearchInput, budget: BudgetGuard): AsyncIterable<ProviderSearchResult> {
    const estimated = estimateSearchCost(input);
    if (!budget.canSpend(estimated.estimatedUsd)) {
      throw new Error("Budget insuficiente para iniciar a busca.");
    }

    throw new Error(
      "GooglePlacesAdapter ainda precisa de chave GOOGLE_PLACES_API_KEY, Field Mask validado e aprovacao de custo antes de executar."
    );
  }

  async getDetails(input: DetailsInput, budget: BudgetGuard): Promise<ProviderSearchResult> {
    if (!budget.canSpend(0.01)) {
      throw new Error("Budget insuficiente para Place Details.");
    }

    throw new Error(
      `Place Details pendente para ${input.externalId}. Configure GOOGLE_PLACES_API_KEY e os campos: ${input.fieldMask.join(", ")}.`
    );
  }

  normalize(record: GooglePlaceSearchResponse): Partial<Company> {
    const domain = record.websiteUri
      ? new URL(record.websiteUri).hostname.replace(/^www\./, "")
      : undefined;

    return {
      name: record.displayName?.text ?? "Nome nao informado",
      category: record.primaryTypeDisplayName?.text ?? "Categoria nao informada",
      address: record.formattedAddress ?? "Endereco nao informado",
      phone: record.nationalPhoneNumber,
      website: record.websiteUri,
      domain,
      rating: record.rating,
      ratingCount: record.userRatingCount,
      revenueStatus: "indisponivel",
      revenueLabel: "Nao disponivel",
      opportunity: "Pendente de diagnostico comercial.",
      recommendedAngle: "Pendente de qualificacao.",
      previouslyProspected: false,
      city: "Nao verificado",
      state: "Nao verificado",
      sources: [
        {
          provider: "google-places",
          field: "place",
          collectedAt: new Date().toISOString(),
          confidence: "media",
          policy: "Respeitar termos, atribuicao, armazenamento permitido e Field Mask."
        }
      ],
      signals: []
    };
  }
}
