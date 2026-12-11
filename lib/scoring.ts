import type { Company, LeadScore, ScoreBreakdown } from "@/lib/types";

const maxByCriterion = {
  niche: 15,
  location: 10,
  contact: 10,
  digitalGap: 20,
  serviceFit: 20,
  sizeFit: 10,
  confidence: 10,
  novelty: 5
};

export function scoreCompany(company: Company): LeadScore {
  const ecommerceSignal = company.signals.find((signal) => signal.type === "ecommerce");
  const mobileSignal = company.signals.find((signal) => signal.type === "mobile");
  const contactSignal = company.signals.find((signal) => signal.type === "contact");
  const dataGapSignal = company.signals.find((signal) => signal.type === "data-gap");

  const breakdown: ScoreBreakdown[] = [
    {
      criterion: "Aderencia ao nicho",
      points: maxByCriterion.niche,
      maxPoints: maxByCriterion.niche,
      evidence: [company.category]
    },
    {
      criterion: "Localizacao alvo",
      points: maxByCriterion.location,
      maxPoints: maxByCriterion.location,
      evidence: [`${company.city}, ${company.state}`]
    },
    {
      criterion: "Canal comercial publico",
      points: company.phone || company.whatsapp || contactSignal ? maxByCriterion.contact : 4,
      maxPoints: maxByCriterion.contact,
      evidence: [company.phone ? "Telefone comercial encontrado" : "Telefone nao confirmado"]
    },
    {
      criterion: "Presenca digital melhoravel",
      points: Math.min(
        maxByCriterion.digitalGap,
        Math.max(8, (mobileSignal?.points ?? 0) + (dataGapSignal?.points ?? 0))
      ),
      maxPoints: maxByCriterion.digitalGap,
      evidence: [
        mobileSignal?.evidence ?? "Diagnostico mobile pendente",
        dataGapSignal?.evidence ?? "Lacunas digitais nao verificadas"
      ]
    },
    {
      criterion: "Fit com servicos eCompany",
      points: Math.min(maxByCriterion.serviceFit, 10 + (ecommerceSignal?.points ?? 0)),
      maxPoints: maxByCriterion.serviceFit,
      evidence: [ecommerceSignal?.evidence ?? company.opportunity]
    },
    {
      criterion: "Porte compativel",
      points: company.size ? 8 : 5,
      maxPoints: maxByCriterion.sizeFit,
      evidence: [company.size ?? "Porte nao confirmado"]
    },
    {
      criterion: "Confianca dos dados",
      points: company.cnpj ? 9 : 6,
      maxPoints: maxByCriterion.confidence,
      evidence: [company.cnpj ? "CNPJ verificado no exemplo demo" : "CNPJ pendente"]
    },
    {
      criterion: "Novidade comercial",
      points: company.previouslyProspected ? 1 : maxByCriterion.novelty,
      maxPoints: maxByCriterion.novelty,
      evidence: [company.previouslyProspected ? "Ja prospectada antes" : "Sem historico de prospeccao"]
    }
  ];

  const score = breakdown.reduce((total, item) => total + item.points, 0);
  const missingData = [
    !company.cnpj ? "CNPJ" : null,
    company.revenueStatus === "indisponivel" ? "faturamento" : null,
    !company.website ? "website" : null
  ].filter(Boolean) as string[];

  return {
    score,
    confidence: score >= 80 && missingData.length <= 1 ? "alta" : score >= 60 ? "media" : "baixa",
    breakdown,
    missingData
  };
}
