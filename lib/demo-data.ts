import type { Company, SearchRunSummary } from "@/lib/types";
import { estimateSearchCost } from "@/lib/costs";
import { scoreCompany } from "@/lib/scoring";

const collectedAt = "2026-10-09";

export const demoCompanies: Company[] = [
  {
    id: "demo-001",
    name: "Marica Prime Imoveis",
    legalName: "Nao verificado",
    category: "Imobiliaria",
    city: "Marica",
    state: "RJ",
    address: "Centro, Marica, RJ",
    phone: "(21) 0000-0000",
    whatsapp: "(21) 90000-0000",
    website: "https://exemplo-imoveis.local",
    domain: "exemplo-imoveis.local",
    cnpj: "Nao verificado",
    cnae: "Nao verificado",
    registrationStatus: "Pendente de fonte autorizada",
    size: "Nao confirmado",
    rating: 4.5,
    ratingCount: 78,
    revenueStatus: "indisponivel",
    revenueLabel: "Nao disponivel",
    opportunity: "Presenca local forte, mas sem fluxo de captacao imobiliaria estruturado no site.",
    recommendedAngle: "Landing pages por bairro, integracao com CRM e WhatsApp comercial rastreavel.",
    previouslyProspected: false,
    sources: [
      {
        provider: "demo",
        field: "nome/endereco/telefone/site",
        collectedAt,
        confidence: "media",
        policy: "Registro local demonstrativo. Substituir por Google Places autorizado."
      }
    ],
    signals: [
      {
        type: "website",
        label: "Site encontrado",
        evidence: "Dominio publico informado no registro demo.",
        confidence: "media",
        points: 4
      },
      {
        type: "mobile",
        label: "Mobile precisa revisao",
        evidence: "Layout demo sinaliza necessidade de validacao responsiva real.",
        confidence: "baixa",
        points: 8
      },
      {
        type: "ecommerce",
        label: "Sem transacao online detectada",
        evidence: "Nao ha fluxo de compra ou captacao avancada validado no exemplo.",
        confidence: "media",
        points: 7
      },
      {
        type: "contact",
        label: "Contato comercial publico",
        evidence: "Telefone/WhatsApp comercial informado.",
        confidence: "media",
        points: 5
      }
    ]
  },
  {
    id: "demo-002",
    name: "Clinica Vida Norte",
    category: "Clinica",
    city: "Niteroi",
    state: "RJ",
    address: "Icarai, Niteroi, RJ",
    phone: "(21) 0000-1111",
    website: "https://clinica-demo.local",
    domain: "clinica-demo.local",
    cnpj: "Nao verificado",
    cnae: "Nao verificado",
    registrationStatus: "Pendente de fonte autorizada",
    size: "Pequeno porte nao confirmado",
    rating: 4.7,
    ratingCount: 134,
    revenueStatus: "indisponivel",
    revenueLabel: "Nao disponivel",
    opportunity: "Canal digital existe, mas a jornada de agendamento ainda pode ser melhorada.",
    recommendedAngle: "Agenda online, formularios de triagem e campanhas locais com rastreamento.",
    previouslyProspected: false,
    sources: [
      {
        provider: "demo",
        field: "nome/endereco/telefone/site",
        collectedAt,
        confidence: "media",
        policy: "Registro local demonstrativo. Substituir por provedor autorizado."
      }
    ],
    signals: [
      {
        type: "website",
        label: "Site institucional",
        evidence: "Presenca institucional encontrada no registro demo.",
        confidence: "media",
        points: 3
      },
      {
        type: "mobile",
        label: "Conversao mobile incerta",
        evidence: "Botao de agendamento nao verificado em coleta real.",
        confidence: "baixa",
        points: 7
      },
      {
        type: "crm-fit",
        label: "Boa aderencia a CRM",
        evidence: "Servicos com recorrencia e necessidade de acompanhamento.",
        confidence: "media",
        points: 6
      }
    ]
  },
  {
    id: "demo-003",
    name: "Atelie Moda Serena",
    category: "Moda",
    city: "Rio de Janeiro",
    state: "RJ",
    address: "Tijuca, Rio de Janeiro, RJ",
    whatsapp: "(21) 91111-1111",
    website: "https://moda-serena.local",
    domain: "moda-serena.local",
    cnpj: "Nao verificado",
    cnae: "Nao verificado",
    registrationStatus: "Pendente de fonte autorizada",
    size: "Micro ou pequeno porte nao confirmado",
    rating: 4.2,
    ratingCount: 45,
    revenueStatus: "indisponivel",
    revenueLabel: "Nao disponivel",
    opportunity: "Marca com produto visual e canal social, mas sem loja virtual validada.",
    recommendedAngle: "E-commerce enxuto, catalogo integrado ao WhatsApp e campanhas sazonais.",
    previouslyProspected: false,
    sources: [
      {
        provider: "demo",
        field: "nome/localizacao/site",
        collectedAt,
        confidence: "media",
        policy: "Registro local demonstrativo."
      }
    ],
    signals: [
      {
        type: "ecommerce",
        label: "Loja virtual nao detectada",
        evidence: "Fluxo de carrinho/checkout nao identificado no exemplo.",
        confidence: "media",
        points: 10
      },
      {
        type: "contact",
        label: "WhatsApp comercial",
        evidence: "WhatsApp empresarial informado no registro demo.",
        confidence: "media",
        points: 5
      },
      {
        type: "data-gap",
        label: "Dados empresariais pendentes",
        evidence: "CNPJ/CNAE precisam de provedor autorizado.",
        confidence: "alta",
        points: 5
      }
    ]
  },
  {
    id: "demo-004",
    name: "Oficina Motor Leste",
    category: "Oficina",
    city: "Sao Goncalo",
    state: "RJ",
    address: "Alcantara, Sao Goncalo, RJ",
    phone: "(21) 0000-2222",
    cnpj: "Nao verificado",
    cnae: "Nao verificado",
    registrationStatus: "Pendente de fonte autorizada",
    rating: 4.8,
    ratingCount: 218,
    revenueStatus: "indisponivel",
    revenueLabel: "Nao disponivel",
    opportunity: "Empresa com avaliacao local relevante e sem website no registro demo.",
    recommendedAngle: "Site local, SEO de servicos, rotas de contato e acompanhamento de leads.",
    previouslyProspected: true,
    sources: [
      {
        provider: "demo",
        field: "nome/endereco/telefone",
        collectedAt,
        confidence: "media",
        policy: "Registro local demonstrativo."
      }
    ],
    signals: [
      {
        type: "data-gap",
        label: "Sem site informado",
        evidence: "Website ausente no registro demo.",
        confidence: "alta",
        points: 9
      },
      {
        type: "contact",
        label: "Telefone comercial",
        evidence: "Telefone comercial informado.",
        confidence: "media",
        points: 4
      }
    ]
  },
  {
    id: "demo-005",
    name: "Contabilidade Horizonte",
    category: "Contabilidade",
    city: "Marica",
    state: "RJ",
    address: "Itaipuacu, Marica, RJ",
    phone: "(21) 0000-3333",
    website: "https://horizonte-contabil.local",
    domain: "horizonte-contabil.local",
    cnpj: "Nao verificado",
    cnae: "Nao verificado",
    registrationStatus: "Pendente de fonte autorizada",
    size: "Nao confirmado",
    rating: 4.4,
    ratingCount: 61,
    revenueStatus: "indisponivel",
    revenueLabel: "Nao disponivel",
    opportunity: "Servico consultivo com potencial para funil B2B e automacao de atendimento.",
    recommendedAngle: "Pagina de captacao por segmento, automacao de leads e CRM comercial.",
    previouslyProspected: false,
    sources: [
      {
        provider: "demo",
        field: "nome/endereco/telefone/site",
        collectedAt,
        confidence: "media",
        policy: "Registro local demonstrativo."
      }
    ],
    signals: [
      {
        type: "website",
        label: "Site institucional",
        evidence: "Dominio informado no registro demo.",
        confidence: "media",
        points: 3
      },
      {
        type: "crm-fit",
        label: "Aderencia a CRM",
        evidence: "Vendas consultivas dependem de acompanhamento e prazo de decisao.",
        confidence: "media",
        points: 6
      },
      {
        type: "mobile",
        label: "Mobile a validar",
        evidence: "Performance e responsividade pendentes de coleta real.",
        confidence: "baixa",
        points: 6
      }
    ]
  }
];

export function buildDemoSummary(requestedLimit: number): SearchRunSummary {
  const delivered = Math.min(requestedLimit, demoCompanies.length);
  const companies = demoCompanies.slice(0, delivered);

  return {
    requested: requestedLimit,
    discovered: Math.min(23, requestedLimit + 8),
    unique: Math.min(17, requestedLimit + 3),
    enriched: companies.filter((company) => company.sources.length > 0).length,
    delivered,
    commercialPhones: companies.filter((company) => company.phone || company.whatsapp).length,
    websites: companies.filter((company) => company.website).length,
    professionalContacts: 0,
    cost: estimateSearchCost({
      niche: "imobiliarias",
      location: "Marica, RJ",
      requestedLimit,
      radiusKm: 12,
      requireWebsite: false,
      excludeProspected: true,
      providers: ["google-places"],
      maxBudgetUsd: 15
    })
  };
}

export const scoredDemoCompanies = demoCompanies
  .map((company) => ({
    company,
    score: scoreCompany(company)
  }))
  .sort((a, b) => b.score.score - a.score.score);
