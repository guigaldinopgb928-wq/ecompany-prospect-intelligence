"use client";

import {
  Activity,
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  DatabaseZap,
  Download,
  ExternalLink,
  Eye,
  FileSearch,
  Filter,
  Gauge,
  History,
  Info,
  Layers3,
  ListChecks,
  Loader2,
  LockKeyhole,
  Moon,
  PanelLeft,
  PlugZap,
  RefreshCcw,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  SquareCheckBig,
  Sun,
  Tags,
  X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { estimateSearchCost, formatCurrency } from "@/lib/costs";
import { buildDemoSummary, scoredDemoCompanies } from "@/lib/demo-data";
import { scoreCompany } from "@/lib/scoring";
import type { Company, Confidence, SearchInput, SearchStageId } from "@/lib/types";
import { cn } from "@/lib/utils";

const stages: Array<{ id: SearchStageId; label: string; detail: string }> = [
  {
    id: "discovery",
    label: "Descoberta",
    detail: "Consulta autorizada por nicho e localizacao."
  },
  {
    id: "normalization",
    label: "Normalizacao",
    detail: "Campos convertidos para o modelo unico."
  },
  {
    id: "deduplication",
    label: "Deduplicacao",
    detail: "Place ID, dominio, telefone, CNPJ e similaridade."
  },
  {
    id: "enrichment",
    label: "Enriquecimento",
    detail: "CNPJ, CNAE, porte e fontes licenciadas."
  },
  {
    id: "diagnostics",
    label: "Diagnostico",
    detail: "Sinais digitais observaveis e canais comerciais."
  },
  {
    id: "scoring",
    label: "Score",
    detail: "Priorizacao comercial explicavel."
  }
];

const sidebarItems = [
  { label: "Dashboard", icon: BarChart3 },
  { label: "Nova pesquisa", icon: Search },
  { label: "Empresas", icon: Building2 },
  { label: "Listas", icon: ClipboardList },
  { label: "Qualificacao", icon: Gauge },
  { label: "CRM", icon: PlugZap },
  { label: "Historico", icon: History },
  { label: "Integracoes", icon: Settings }
];

const defaultInput: SearchInput = {
  niche: "imobiliarias",
  location: "Marica, RJ",
  requestedLimit: 50,
  radiusKm: 12,
  requireWebsite: false,
  excludeProspected: true,
  providers: ["google-places"],
  maxBudgetUsd: 15
};

type ScoredCompany = {
  company: Company;
  score: ReturnType<typeof scoreCompany>;
};

export function ProspectWorkspace() {
  const [input, setInput] = useState<SearchInput>(defaultInput);
  const [isRunning, setIsRunning] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>(["demo-001", "demo-003"]);
  const [activeId, setActiveId] = useState(scoredDemoCompanies[0]?.company.id ?? "");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const cost = useMemo(() => estimateSearchCost(input), [input]);
  const visibleCompanies = useMemo(() => {
    const filtered = scoredDemoCompanies.filter(({ company }) => {
      if (input.requireWebsite && !company.website) return false;
      if (input.excludeProspected && company.previouslyProspected) return false;
      return true;
    });

    return filtered.slice(0, Math.min(input.requestedLimit, filtered.length));
  }, [input.excludeProspected, input.requireWebsite, input.requestedLimit]);

  const summary = useMemo(() => {
    const base = buildDemoSummary(input.requestedLimit);
    const companies = visibleCompanies.map(({ company }) => company);

    return {
      ...base,
      delivered: companies.length,
      commercialPhones: companies.filter((company) => company.phone || company.whatsapp).length,
      websites: companies.filter((company) => company.website).length,
      cost
    };
  }, [cost, input.requestedLimit, visibleCompanies]);

  const activeCompany = visibleCompanies.find(({ company }) => company.id === activeId) ?? visibleCompanies[0];
  const completedStages = isRunning ? stageIndex : stages.length;
  const progress = Math.round((completedStages / stages.length) * 100);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setStageIndex((current) => {
        if (current >= stages.length) {
          window.clearInterval(timer);
          setIsRunning(false);
          return stages.length;
        }
        return current + 1;
      });
    }, 620);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  function runSearch() {
    setIsRunning(true);
    setStageIndex(0);
  }

  function toggleSelected(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  function exportCsv() {
    const selected = visibleCompanies.filter(({ company }) => selectedIds.includes(company.id));
    const rows = selected.map(({ company, score }) => ({
      nome: company.name,
      nicho: company.category,
      cidade: `${company.city}/${company.state}`,
      telefone: company.phone ?? company.whatsapp ?? "",
      site: company.website ?? "",
      faturamento: company.revenueLabel,
      score: score.score,
      oportunidade: company.opportunity
    }));

    const header = Object.keys(rows[0] ?? { aviso: "Nenhuma empresa selecionada" });
    const csv = [
      header.join(","),
      ...rows.map((row) =>
        header
          .map((key) => `"${String(row[key as keyof typeof row] ?? "").replaceAll("\"", "\"\"")}"`)
          .join(",")
      )
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "ecompany-prospects-demo.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main
      className={cn(
        "min-h-[100dvh] text-slate-950",
        theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-[#f6f8fb] text-slate-950"
      )}
    >
      <div className="grid min-h-[100dvh] grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)]">
        <aside className="border-r border-slate-200 bg-[#07111f] text-white lg:min-h-[100dvh]">
          <div className="flex h-full flex-col">
            <div className="border-b border-white/10 p-5">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#0b5cff]">
                  <DatabaseZap className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight">eCompany</p>
                  <h1 className="text-base font-bold leading-tight">Prospect Intelligence</h1>
                </div>
              </div>
            </div>

            <nav className="flex-1 space-y-1 p-3" aria-label="Navegacao principal">
              {sidebarItems.map((item) => (
                <button
                  key={item.label}
                  className={cn(
                    "focus-ring flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-slate-300 transition hover:bg-white/8 hover:text-white active:translate-y-px",
                    item.label === "Nova pesquisa" && "bg-white/12 text-white"
                  )}
                  type="button"
                  title={item.label}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="border-t border-white/10 p-4">
              <div className="rounded-lg border border-cyan-400/25 bg-cyan-400/8 p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-cyan-100">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  LGPD por design
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-300">
                  Dados pessoais privados ficam bloqueados. Cada campo precisa de fonte e politica.
                </p>
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0">
          <header
            className={cn(
              "sticky top-0 z-20 border-b px-4 py-3 backdrop-blur md:px-6",
              theme === "dark"
                ? "border-white/10 bg-slate-950/88"
                : "border-slate-200 bg-white/88"
            )}
          >
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className={cn(
                    "focus-ring flex size-9 items-center justify-center rounded-md border active:translate-y-px lg:hidden",
                    theme === "dark" ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                  )}
                  title="Abrir menu"
                >
                  <PanelLeft className="size-4" aria-hidden="true" />
                </button>
                <div>
                  <p className={cn("text-xs font-semibold uppercase", theme === "dark" ? "text-blue-300" : "text-blue-700")}>
                    Fase 1 local
                  </p>
                  <h2 className="text-xl font-bold tracking-normal md:text-2xl">
                    Pesquisa qualificada de empresas
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusPill tone="warning" icon={AlertTriangle}>
                  Modo demo local
                </StatusPill>
                <button
                  type="button"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className={cn(
                    "focus-ring flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium active:translate-y-px",
                    theme === "dark"
                      ? "border-white/10 bg-white/5 text-slate-100"
                      : "border-slate-200 bg-white text-slate-700"
                  )}
                  title="Alternar tema"
                >
                  {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                  Tema
                </button>
              </div>
            </div>
          </header>

          <div className="grid gap-4 p-4 md:p-6 2xl:grid-cols-[minmax(0,1fr)_390px]">
            <div className="min-w-0 space-y-4">
              <section
                className={cn(
                  "rounded-lg border p-4",
                  theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"
                )}
                aria-labelledby="new-search"
              >
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                  <div>
                    <h3 id="new-search" className="text-lg font-bold">
                      Nova pesquisa
                    </h3>
                    <p className={cn("mt-1 max-w-3xl text-sm", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
                      Informe o alvo, estime custo e execute somente quando a fonte autorizada estiver configurada.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <Metric label="Solicitados" value={String(summary.requested)} theme={theme} />
                    <Metric label="Unicos" value={String(summary.unique)} theme={theme} />
                    <Metric label="Sites" value={String(summary.websites)} theme={theme} />
                    <Metric label="Custo ref." value={formatCurrency(cost.estimatedUsd)} theme={theme} />
                  </div>
                </div>

                <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_1fr_150px_150px]">
                  <Field label="Nicho" theme={theme}>
                    <input
                      className={inputClass(theme)}
                      value={input.niche}
                      onChange={(event) => setInput({ ...input, niche: event.target.value })}
                    />
                  </Field>
                  <Field label="Localizacao" theme={theme}>
                    <input
                      className={inputClass(theme)}
                      value={input.location}
                      onChange={(event) => setInput({ ...input, location: event.target.value })}
                    />
                  </Field>
                  <Field label="Quantidade" theme={theme}>
                    <input
                      className={inputClass(theme)}
                      max={300}
                      min={1}
                      type="number"
                      value={input.requestedLimit}
                      onChange={(event) =>
                        setInput({
                          ...input,
                          requestedLimit: Math.max(1, Math.min(300, Number(event.target.value)))
                        })
                      }
                    />
                  </Field>
                  <Field label="Raio km" theme={theme}>
                    <input
                      className={inputClass(theme)}
                      max={100}
                      min={1}
                      type="number"
                      value={input.radiusKm}
                      onChange={(event) =>
                        setInput({
                          ...input,
                          radiusKm: Math.max(1, Math.min(100, Number(event.target.value)))
                        })
                      }
                    />
                  </Field>
                </div>

                <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="flex flex-wrap gap-2">
                    <Toggle
                      checked={input.requireWebsite}
                      icon={ExternalLink}
                      label="Com site"
                      onChange={() => setInput({ ...input, requireWebsite: !input.requireWebsite })}
                      theme={theme}
                    />
                    <Toggle
                      checked={input.excludeProspected}
                      icon={History}
                      label="Excluir prospectadas"
                      onChange={() =>
                        setInput({ ...input, excludeProspected: !input.excludeProspected })
                      }
                      theme={theme}
                    />
                    <StatusPill tone="info" icon={LockKeyhole}>
                      APIs pagas desativadas
                    </StatusPill>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={cn(
                        "focus-ring flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-semibold active:translate-y-px",
                        theme === "dark"
                          ? "border-white/10 bg-white/5 text-slate-100"
                          : "border-slate-200 bg-white text-slate-800"
                      )}
                      title="Recalcular estimativa"
                    >
                      <RefreshCcw className="size-4" aria-hidden="true" />
                      Recalcular
                    </button>
                    <button
                      type="button"
                      onClick={runSearch}
                      className="focus-ring flex h-10 items-center gap-2 rounded-md bg-[#0b5cff] px-4 text-sm font-bold text-white shadow-sm shadow-blue-950/15 transition hover:bg-[#004be0] active:translate-y-px"
                    >
                      {isRunning ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Search className="size-4" aria-hidden="true" />
                      )}
                      Executar demo
                    </button>
                  </div>
                </div>
              </section>

              <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_310px]">
                <div
                  className={cn(
                    "rounded-lg border p-4",
                    theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"
                  )}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-base font-bold">Pipeline da pesquisa</h3>
                      <p className={cn("mt-1 text-sm", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
                        {isRunning ? "Coleta demonstrativa em andamento." : "Ultima execucao demonstrativa concluida."}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <Activity className={cn("size-4", isRunning ? "text-blue-500" : "text-emerald-500")} />
                      {progress}%
                    </div>
                  </div>
                  <div
                    className={cn(
                      "mt-4 h-2 rounded-full",
                      theme === "dark" ? "bg-white/8" : "bg-slate-100"
                    )}
                  >
                    <div
                      className="h-2 rounded-full bg-[#0b5cff] transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                    {stages.map((stage, index) => {
                      const isDone = completedStages > index;
                      const isActive = isRunning && completedStages === index;
                      return (
                        <div
                          key={stage.id}
                          className={cn(
                            "rounded-md border p-3",
                            theme === "dark" ? "border-white/10 bg-slate-950/30" : "border-slate-200 bg-slate-50",
                            isDone && "border-blue-200 bg-blue-50 text-blue-950",
                            theme === "dark" && isDone && "border-blue-500/30 bg-blue-500/10 text-blue-100"
                          )}
                        >
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            {isDone ? (
                              <CheckCircle2 className="size-4 text-emerald-500" aria-hidden="true" />
                            ) : isActive ? (
                              <Loader2 className="size-4 animate-spin text-blue-500" aria-hidden="true" />
                            ) : (
                              <Clock3 className="size-4 text-slate-400" aria-hidden="true" />
                            )}
                            {stage.label}
                          </div>
                          <p className={cn("mt-1 text-xs leading-5", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
                            {stage.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={cn(
                    "rounded-lg border p-4",
                    theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-bold">Custo e limites</h3>
                    <CircleDollarSign className="size-5 text-blue-500" aria-hidden="true" />
                  </div>
                  <dl className="mt-4 space-y-3 text-sm">
                    <CostLine label="Eventos de busca" value={String(cost.searchEvents)} theme={theme} />
                    <CostLine label="Detalhes solicitados" value={String(cost.detailsEvents)} theme={theme} />
                    <CostLine label="Estimativa Google" value={formatCurrency(cost.estimatedUsd)} theme={theme} />
                    <CostLine label="Budget maximo" value={formatCurrency(input.maxBudgetUsd)} theme={theme} />
                  </dl>
                  <div
                    className={cn(
                      "mt-4 rounded-md border p-3 text-xs leading-5",
                      theme === "dark"
                        ? "border-amber-400/30 bg-amber-400/10 text-amber-100"
                        : "border-amber-200 bg-amber-50 text-amber-900"
                    )}
                  >
                    Valores sao referencia. Antes de producao, validar SKUs, termos e campos permitidos.
                  </div>
                </div>
              </section>

              <section
                className={cn(
                  "overflow-hidden rounded-lg border",
                  theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"
                )}
              >
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-white/10 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-base font-bold">Empresas priorizadas</h3>
                    <p className={cn("mt-1 text-sm", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
                      {summary.delivered} entregues de {summary.requested} solicitadas no modo demo.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={secondaryButtonClass(theme)}
                      title="Filtrar resultados"
                    >
                      <Filter className="size-4" aria-hidden="true" />
                      Filtros
                    </button>
                    <button
                      type="button"
                      className={secondaryButtonClass(theme)}
                      title="Configurar colunas"
                    >
                      <SlidersHorizontal className="size-4" aria-hidden="true" />
                      Colunas
                    </button>
                    <button
                      type="button"
                      onClick={exportCsv}
                      className={secondaryButtonClass(theme)}
                      title="Exportar CSV permitido"
                    >
                      <Download className="size-4" aria-hidden="true" />
                      Exportar
                    </button>
                  </div>
                </div>

                <div className="scrollbar-thin overflow-x-auto">
                  <table className="w-full min-w-[980px] border-collapse text-left text-sm">
                    <thead className={theme === "dark" ? "bg-slate-900 text-slate-300" : "bg-slate-50 text-slate-600"}>
                      <tr>
                        <Th>Sel.</Th>
                        <Th>Empresa</Th>
                        <Th>Cidade</Th>
                        <Th>Contato</Th>
                        <Th>Site</Th>
                        <Th>Faturamento</Th>
                        <Th>Score</Th>
                        <Th>Origem</Th>
                        <Th>Acoes</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleCompanies.map((item) => (
                        <CompanyRow
                          key={item.company.id}
                          item={item}
                          active={activeCompany?.company.id === item.company.id}
                          selected={selectedIds.includes(item.company.id)}
                          theme={theme}
                          onOpen={() => setActiveId(item.company.id)}
                          onToggle={() => toggleSelected(item.company.id)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <aside className="space-y-4">
              {activeCompany ? (
                <CompanyDetail item={activeCompany} theme={theme} onClose={() => setActiveId("")} />
              ) : (
                <EmptyPanel theme={theme} />
              )}

              <section
                className={cn(
                  "rounded-lg border p-4",
                  theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"
                )}
              >
                <div className="flex items-center gap-2">
                  <Layers3 className="size-5 text-blue-500" aria-hidden="true" />
                  <h3 className="font-bold">Provedores</h3>
                </div>
                <div className="mt-4 space-y-2">
                  <ProviderLine label="Google Places" status="Contrato pronto" theme={theme} />
                  <ProviderLine label="CNPJ autorizado" status="Pendente" theme={theme} />
                  <ProviderLine label="CRM" status="Pendente" theme={theme} />
                </div>
              </section>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}

function Field({
  children,
  label,
  theme
}: {
  children: React.ReactNode;
  label: string;
  theme: "light" | "dark";
}) {
  return (
    <label className="block">
      <span className={cn("text-xs font-semibold", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Toggle({
  checked,
  icon: Icon,
  label,
  onChange,
  theme
}: {
  checked: boolean;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  onChange: () => void;
  theme: "light" | "dark";
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cn(
        "focus-ring flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium active:translate-y-px",
        checked
          ? "border-blue-500 bg-blue-50 text-blue-800"
          : theme === "dark"
            ? "border-white/10 bg-white/5 text-slate-300"
            : "border-slate-200 bg-white text-slate-700"
      )}
      aria-pressed={checked}
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}

function Metric({ label, value, theme }: { label: string; value: string; theme: "light" | "dark" }) {
  return (
    <div
      className={cn(
        "min-w-[96px] rounded-md border px-3 py-2",
        theme === "dark" ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50"
      )}
    >
      <dt className={cn("text-[12px]", theme === "dark" ? "text-slate-400" : "text-slate-500")}>
        {label}
      </dt>
      <dd className="mt-1 text-sm font-bold">{value}</dd>
    </div>
  );
}

function CostLine({ label, value, theme }: { label: string; value: string; theme: "light" | "dark" }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className={theme === "dark" ? "text-slate-300" : "text-slate-600"}>{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

function StatusPill({
  children,
  icon: Icon,
  tone
}: {
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  tone: "warning" | "info" | "success";
}) {
  const toneClass = {
    warning: "border-amber-300 bg-amber-50 text-amber-900",
    info: "border-blue-200 bg-blue-50 text-blue-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800"
  }[tone];

  return (
    <span className={cn("inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold", toneClass)}>
      <Icon className="size-4" aria-hidden="true" />
      {children}
    </span>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="whitespace-nowrap px-4 py-3 text-xs font-bold uppercase">{children}</th>;
}

function CompanyRow({
  active,
  item,
  onOpen,
  onToggle,
  selected,
  theme
}: {
  active: boolean;
  item: ScoredCompany;
  onOpen: () => void;
  onToggle: () => void;
  selected: boolean;
  theme: "light" | "dark";
}) {
  const { company, score } = item;
  return (
    <tr
      className={cn(
        "border-t",
        theme === "dark" ? "border-white/10" : "border-slate-200",
        active && (theme === "dark" ? "bg-blue-500/10" : "bg-blue-50/70")
      )}
    >
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "focus-ring flex size-8 items-center justify-center rounded-md border active:translate-y-px",
            selected
              ? "border-blue-500 bg-blue-600 text-white"
              : theme === "dark"
                ? "border-white/10 bg-white/5 text-slate-300"
                : "border-slate-200 bg-white text-slate-600"
          )}
          title={selected ? "Remover selecao" : "Selecionar empresa"}
        >
          <SquareCheckBig className="size-4" aria-hidden="true" />
        </button>
      </td>
      <td className="px-4 py-3">
        <div className="font-semibold">{company.name}</div>
        <div className={cn("text-xs", theme === "dark" ? "text-slate-400" : "text-slate-500")}>
          {company.category}
        </div>
      </td>
      <td className="px-4 py-3">
        {company.city}/{company.state}
      </td>
      <td className="px-4 py-3">{company.phone ?? company.whatsapp ?? "Nao disponivel"}</td>
      <td className="px-4 py-3">
        {company.website ? (
          <span className="inline-flex items-center gap-1 font-medium text-blue-600">
            {company.domain}
            <ExternalLink className="size-3" aria-hidden="true" />
          </span>
        ) : (
          <span className={theme === "dark" ? "text-slate-400" : "text-slate-500"}>Sem site</span>
        )}
      </td>
      <td className="px-4 py-3">{company.revenueLabel}</td>
      <td className="px-4 py-3">
        <ScoreBadge score={score.score} confidence={score.confidence} />
      </td>
      <td className="px-4 py-3">
        <span className="rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600">
          Demo
        </span>
      </td>
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={onOpen}
          className={secondaryButtonClass(theme)}
          title="Abrir ficha"
        >
          <Eye className="size-4" aria-hidden="true" />
          Ficha
        </button>
      </td>
    </tr>
  );
}

function CompanyDetail({
  item,
  onClose,
  theme
}: {
  item: ScoredCompany;
  onClose: () => void;
  theme: "light" | "dark";
}) {
  const { company, score } = item;
  return (
    <section
      className={cn(
        "rounded-lg border p-4",
        theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold">{company.name}</h3>
            <ScoreBadge score={score.score} confidence={score.confidence} />
          </div>
          <p className={cn("mt-1 text-sm", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
            {company.category} em {company.city}/{company.state}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={cn(
            "focus-ring flex size-9 items-center justify-center rounded-md border active:translate-y-px",
            theme === "dark" ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
          )}
          title="Fechar ficha"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <InfoTile label="Telefone" value={company.phone ?? company.whatsapp ?? "Nao disponivel"} theme={theme} />
        <InfoTile label="Site" value={company.domain ?? "Nao disponivel"} theme={theme} />
        <InfoTile label="CNPJ" value={company.cnpj ?? "Pendente"} theme={theme} />
        <InfoTile label="Faturamento" value={company.revenueLabel} theme={theme} />
      </div>

      <div className="mt-4">
        <h4 className="text-sm font-bold">Oportunidade</h4>
        <p className={cn("mt-2 text-sm leading-6", theme === "dark" ? "text-slate-300" : "text-slate-700")}>
          {company.opportunity}
        </p>
        <div
          className={cn(
            "mt-3 rounded-md border p-3 text-sm leading-6",
            theme === "dark" ? "border-blue-400/25 bg-blue-400/10" : "border-blue-100 bg-blue-50 text-blue-950"
          )}
        >
          <strong>Abordagem sugerida:</strong> {company.recommendedAngle}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="text-sm font-bold">Evidencias</h4>
        <div className="mt-2 space-y-2">
          {company.signals.map((signal) => (
            <div
              key={`${company.id}-${signal.label}`}
              className={cn(
                "rounded-md border p-3",
                theme === "dark" ? "border-white/10 bg-slate-950/30" : "border-slate-200 bg-slate-50"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">{signal.label}</div>
                  <p className={cn("mt-1 text-xs leading-5", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
                    {signal.evidence}
                  </p>
                </div>
                <ConfidenceBadge confidence={signal.confidence} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="text-sm font-bold">Score explicado</h4>
        <div className="mt-2 space-y-2">
          {score.breakdown.slice(0, 5).map((item) => (
            <div key={item.criterion}>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className={theme === "dark" ? "text-slate-300" : "text-slate-600"}>{item.criterion}</span>
                <span className="font-semibold">
                  {item.points}/{item.maxPoints}
                </span>
              </div>
              <div className={cn("mt-1 h-1.5 rounded-full", theme === "dark" ? "bg-white/10" : "bg-slate-100")}>
                <div
                  className="h-1.5 rounded-full bg-[#0b5cff]"
                  style={{ width: `${(item.points / item.maxPoints) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function InfoTile({ label, value, theme }: { label: string; value: string; theme: "light" | "dark" }) {
  return (
    <div
      className={cn(
        "min-h-[76px] rounded-md border p-3",
        theme === "dark" ? "border-white/10 bg-slate-950/30" : "border-slate-200 bg-slate-50"
      )}
    >
      <div className={cn("text-[12px] font-semibold", theme === "dark" ? "text-slate-400" : "text-slate-500")}>
        {label}
      </div>
      <div className="mt-1 break-words text-sm font-semibold">{value}</div>
    </div>
  );
}

function ProviderLine({
  label,
  status,
  theme
}: {
  label: string;
  status: string;
  theme: "light" | "dark";
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm",
        theme === "dark" ? "border-white/10 bg-slate-950/30" : "border-slate-200 bg-slate-50"
      )}
    >
      <span className="font-medium">{label}</span>
      <span className={theme === "dark" ? "text-slate-300" : "text-slate-500"}>{status}</span>
    </div>
  );
}

function EmptyPanel({ theme }: { theme: "light" | "dark" }) {
  return (
    <section
      className={cn(
        "rounded-lg border p-6 text-center",
        theme === "dark" ? "border-white/10 bg-white/[0.03]" : "border-slate-200 bg-white"
      )}
    >
      <FileSearch className="mx-auto size-8 text-blue-500" aria-hidden="true" />
      <h3 className="mt-3 font-bold">Selecione uma empresa</h3>
      <p className={cn("mt-2 text-sm", theme === "dark" ? "text-slate-300" : "text-slate-600")}>
        A ficha exibe fontes, lacunas, diagnostico e pontuacao.
      </p>
    </section>
  );
}

function ScoreBadge({ confidence, score }: { confidence: Confidence; score: number }) {
  const tone =
    score >= 80
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : score >= 65
        ? "border-blue-200 bg-blue-50 text-blue-800"
        : "border-amber-200 bg-amber-50 text-amber-900";

  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-bold", tone)}>
      {score}
      <span className="font-medium">/{confidence}</span>
    </span>
  );
}

function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const label = confidence === "alta" ? "Alta" : confidence === "media" ? "Media" : "Baixa";
  return (
    <span className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-1 text-[12px] font-semibold text-slate-600">
      {label}
    </span>
  );
}

function inputClass(theme: "light" | "dark") {
  return cn(
    "focus-ring h-10 w-full rounded-md border px-3 text-sm outline-none",
    theme === "dark"
      ? "border-white/10 bg-white/5 text-slate-100 placeholder:text-slate-500"
      : "border-slate-200 bg-white text-slate-950 placeholder:text-slate-400"
  );
}

function secondaryButtonClass(theme: "light" | "dark") {
  return cn(
    "focus-ring inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold active:translate-y-px",
    theme === "dark"
      ? "border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
  );
}
