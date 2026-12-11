# eCompany Prospect Intelligence: prospecção B2B com pontuação de leads

Ferramenta para encontrar empresas brasileiras de um nicho e região, enriquecer os dados, diagnosticar a presença digital de cada uma e ordenar quem vale a pena abordar primeiro.

> **Status:** fase 1, em modo demonstração. A interface e as regras de pontuação e custo funcionam com dados de exemplo, sem chamar APIs pagas. As integrações reais (Google Places, CNPJ e CRM) estão definidas por contrato e dependem de chaves.

## O problema

Prospectar empresas manualmente toma horas: buscar no Google Maps, abrir o site de cada uma, conferir CNPJ e anotar tudo numa planilha. E muitas vezes se gasta tempo com leads que nunca iam comprar.

## O que está pronto

- **Nova pesquisa** por nicho, localização, raio, limite de resultados e filtros.
- **Estimativa de custo antes de rodar**, calculada pelo número de buscas e consultas de detalhe na API do Google Places.
- **Pipeline visual:** coleta → remoção de duplicadas → enriquecimento → diagnóstico → pontuação.
- **Pontuação de 0 a 100** em 8 critérios com pesos (aderência ao nicho, localização, canal de contato, presença digital que pode melhorar, encaixe com os serviços, porte, confiança dos dados e novidade). Cada critério mostra a evidência usada.
- **Ficha da empresa** com as evidências usadas e **exportação em CSV**.
- **Modo demonstração** identificado na tela, para testar sem gastar créditos.

## Arquitetura

```
Interface (Next.js)  ──▶  lib/scoring.ts     pontuação e justificativa
                     ──▶  lib/costs.ts       estimativa de custo por provedor
                     ──▶  lib/contracts.ts   contratos dos provedores (Places, CNPJ, CRM)
                     ──▶  lib/providers/     implementação do Google Places
Prisma (PostgreSQL)  ──   21 modelos: pesquisas, empresas, fontes, sinais digitais,
                          pontuações, listas, oportunidades, uso de provedores, auditoria
```

O modelo de dados já prevê `DataSuppression` (pedidos de não contato, com o identificador guardado como hash) e `ProviderUsage` (consumo de cada API), pensando em LGPD e controle de custo.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · TanStack Query · React Hook Form + Zod · Prisma

## Como rodar

```bash
npm install
cp .env.example .env     # opcional no modo demonstração
npm run dev
npm run typecheck
npm run prisma:validate
```

| Variável | Para que serve |
| --- | --- |
| `DATABASE_URL` | Banco PostgreSQL |
| `GOOGLE_PLACES_API_KEY` | Busca de empresas no Google Places |
| `CNPJ_PROVIDER_BASE_URL`, `CNPJ_PROVIDER_API_KEY` | Consulta de CNPJ, CNAE e sócios |
| `CRM_PROVIDER_BASE_URL`, `CRM_PROVIDER_API_KEY` | Envio das oportunidades para o CRM |

## Próximos passos

- Ligar o Google Places com faturamento e uma fonte autorizada de dados de CNPJ.
- Fila (Redis) para pesquisas grandes rodarem em segundo plano.
- Envio das empresas qualificadas para o [eCompany CRM](https://github.com/guigaldinopgb928-wq/ecompany-crm).
- Fixar as versões das dependências (hoje estão como `latest`).
