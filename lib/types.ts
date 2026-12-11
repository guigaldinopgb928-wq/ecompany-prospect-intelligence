export type Confidence = "baixa" | "media" | "alta";

export type SearchStageId =
  | "discovery"
  | "normalization"
  | "deduplication"
  | "enrichment"
  | "diagnostics"
  | "scoring";

export type ProviderId = "google-places" | "cnpj-authorized" | "licensed-b2b" | "crm";

export type SearchInput = {
  niche: string;
  location: string;
  requestedLimit: number;
  radiusKm: number;
  requireWebsite: boolean;
  excludeProspected: boolean;
  providers: ProviderId[];
  maxBudgetUsd: number;
};

export type SourceRecord = {
  provider: ProviderId | "demo";
  field: string;
  collectedAt: string;
  confidence: Confidence;
  policy: string;
};

export type DigitalSignal = {
  type:
    | "website"
    | "mobile"
    | "ecommerce"
    | "contact"
    | "performance"
    | "crm-fit"
    | "data-gap";
  label: string;
  evidence: string;
  confidence: Confidence;
  points: number;
};

export type RevenueStatus =
  | "indisponivel"
  | "declarado"
  | "provedor-licenciado"
  | "estimado";

export type Company = {
  id: string;
  name: string;
  legalName?: string;
  category: string;
  city: string;
  state: string;
  address: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  domain?: string;
  cnpj?: string;
  cnae?: string;
  registrationStatus?: string;
  size?: string;
  rating?: number;
  ratingCount?: number;
  revenueStatus: RevenueStatus;
  revenueLabel: string;
  opportunity: string;
  recommendedAngle: string;
  previouslyProspected: boolean;
  sources: SourceRecord[];
  signals: DigitalSignal[];
};

export type ScoreBreakdown = {
  criterion: string;
  points: number;
  maxPoints: number;
  evidence: string[];
};

export type LeadScore = {
  score: number;
  confidence: Confidence;
  breakdown: ScoreBreakdown[];
  missingData: string[];
};

export type CostEstimate = {
  searchEvents: number;
  detailsEvents: number;
  estimatedUsd: number;
  notes: string[];
};

export type SearchRunSummary = {
  requested: number;
  discovered: number;
  unique: number;
  enriched: number;
  delivered: number;
  commercialPhones: number;
  websites: number;
  professionalContacts: number;
  cost: CostEstimate;
};
