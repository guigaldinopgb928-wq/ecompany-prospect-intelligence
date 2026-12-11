import { z } from "zod";
import type { Company, CostEstimate, SearchInput } from "@/lib/types";

export const searchInputSchema = z.object({
  niche: z.string().min(2, "Informe um nicho com pelo menos 2 caracteres."),
  location: z.string().min(2, "Informe cidade, estado ou regiao."),
  requestedLimit: z.number().int().min(1).max(300),
  radiusKm: z.number().min(1).max(100),
  requireWebsite: z.boolean(),
  excludeProspected: z.boolean(),
  providers: z.array(z.enum(["google-places", "cnpj-authorized", "licensed-b2b", "crm"])).min(1),
  maxBudgetUsd: z.number().min(0)
});

export type ValidatedSearchInput = z.infer<typeof searchInputSchema>;

export type ProviderSearchResult = {
  externalId: string;
  provider: string;
  raw: unknown;
  normalized: Partial<Company>;
  confidence: number;
};

export type DetailsInput = {
  externalId: string;
  fieldMask: string[];
};

export type BudgetGuard = {
  maxUsd: number;
  spentUsd: number;
  canSpend(nextUsd: number): boolean;
};

export interface ProviderAdapter {
  id: string;
  label: string;
  estimateCost(input: SearchInput): Promise<CostEstimate>;
  search(input: SearchInput, budget: BudgetGuard): AsyncIterable<ProviderSearchResult>;
  getDetails(input: DetailsInput, budget: BudgetGuard): Promise<ProviderSearchResult>;
  normalize(record: unknown): Partial<Company>;
}
