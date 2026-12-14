"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ForecastResponse } from "@/types/api";
import { useLanguage } from "@/providers/language-provider";
import { formatMoney } from "@/lib/i18n";

interface ForecastBreakdownModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  metricType: "forecastT2" | "accuracy" | "coverage" | "openExpenses" | null;
  forecast?: ForecastResponse | null;
  periodLabel?: string;
  referenceYear?: number;
}

export function ForecastBreakdownModal({
  open,
  onOpenChange,
  metricType,
  forecast,
  periodLabel,
  referenceYear,
}: ForecastBreakdownModalProps) {
  const { locale, intlLocale, tx } = useLanguage();

  if (!metricType) return null;

  const kpis = forecast?.kpis;

  const metricInfo: Record<
    string,
    { title: string; subtitle: string; formula: string; explanation: string }
  > = {
    forecastT2: {
      title: tx("Detalhamento: Previsão Trimestre T2", "Breakdown: Q2 Forecast"),
      subtitle: tx(
        `${formatMoney(kpis?.forecastT2 ?? 0, locale)} projetado para os próximos 3 meses (Teto T2: ${formatMoney(kpis?.forecastT2Ceiling ?? 0, locale)})`,
        `${formatMoney(kpis?.forecastT2 ?? 0, locale)} projected for the next 3 months (Q2 Ceiling: ${formatMoney(kpis?.forecastT2Ceiling ?? 0, locale)})`
      ),
      formula:
        locale === "pt" && kpis?.formulas?.forecastT2
          ? kpis.formulas.forecastT2
          : tx(
              "Previsão T2 = gasto mensal consolidado dos lançamentos reais x 3 meses (Teto T2 = soma dos tetos das categorias x 3).",
              "Q2 Forecast = consolidated monthly spend from actual transactions × 3 months (Q2 Ceiling = sum of category ceilings × 3)."
            ),
      explanation: tx(
        "Calculado de forma determinística multiplicando a despesa mensal corrente por 3 meses, comparada ao teto trimestral consolidado de todos os centros de custo cadastrados.",
        "Deterministically calculated by multiplying current monthly expenses by 3 months and comparing against the consolidated quarterly ceiling across all registered cost centers."
      ),
    },
    accuracy: {
      title: tx("Detalhamento: Acurácia Histórica", "Breakdown: Historical Accuracy"),
      subtitle: tx(
        `${kpis?.accuracyPct ?? 0}% de aderência média às previsões e tetos`,
        `${kpis?.accuracyPct ?? 0}% average adherence to forecasts and ceilings`
      ),
      formula:
        locale === "pt" && kpis?.formulas?.accuracy
          ? kpis.formulas.accuracy
          : tx(
              "Acurácia Histórica = 100 - (|teto_total - gasto_real| / teto_total * 50)% de aderência média.",
              "Historical Accuracy = 100 - (|total_ceiling - actual_spend| / total_ceiling * 50)% average adherence."
            ),
      explanation: tx(
        "Mede a proximidade entre os gastos reais das categorias e os limites orçamentários estabelecidos, sem desvios abruptos.",
        "Measures how closely actual category spending tracks the established budget limits without sudden deviations."
      ),
    },
    coverage: {
      title: tx("Detalhamento: Cobertura de Saldo", "Breakdown: Balance Coverage"),
      subtitle:
        kpis?.balanceCoverage !== null && kpis?.balanceCoverage !== undefined
          ? tx(
              `${kpis.balanceCoverage.toLocaleString(intlLocale, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })} meses de autonomia financeira`,
              `${kpis.balanceCoverage.toLocaleString(intlLocale, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })} months of financial runway`
            )
          : tx(
              "— (Sem despesas no período para calcular)",
              "— (No expenses in period to calculate)"
            ),
      formula:
        locale === "pt" && kpis?.formulas?.coverage
          ? kpis.formulas.coverage
          : tx(
              "Cobertura de Saldo = saldo acumulado total das contas ativas / despesas mensais.",
              "Balance Coverage = total accumulated balance of active accounts / monthly expenses."
            ),
      explanation: tx(
        "Indica quantos meses a empresa consegue honrar suas despesas operacionais utilizando exclusivamente o saldo líquido disponível nas contas bancárias ativas.",
        "Indicates how many months the company can cover its operating expenses using solely the net liquid balance available in active bank accounts."
      ),
    },
    openExpenses: {
      title: tx("Detalhamento: Despesas em Aberto", "Breakdown: Open Expenses"),
      subtitle: tx(
        `${formatMoney(kpis?.openExpensesAmount ?? 0, locale)} pendentes (${kpis?.openExpensesCount ?? 0} faturas)`,
        `${formatMoney(kpis?.openExpensesAmount ?? 0, locale)} pending (${kpis?.openExpensesCount ?? 0} invoices)`
      ),
      formula:
        locale === "pt" && kpis?.formulas?.openExpenses
          ? kpis.formulas.openExpenses
          : tx(
              "Despesas em Aberto = ∑(despesas com status PENDING ou data futura no período).",
              "Open Expenses = ∑(expenses with PENDING status or future date in the period)."
            ),
      explanation: tx(
        "Soma de compromissos operacionais, boletos e contratos cadastrados que ainda aguardam conciliação bancária ou liquidação no mês corrente.",
        "Sum of operating commitments, bills, and registered contracts still awaiting bank reconciliation or settlement in the current month."
      ),
    },
  };

  const current = metricInfo[metricType];
  const quarterly = forecast?.quarterlyForecast || [];

  const formatQuarterLabel = (quarter: string) => {
    if (locale === "en") {
      return quarter.replace(/^T(\d)$/i, "Q$1");
    }
    return quarter;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card border-input rounded-2xl shadow-xl text-foreground max-h-[85vh] flex flex-col p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-base sm:text-lg font-semibold text-foreground tracking-tight">
            {current.title}
          </DialogTitle>
          <p className="text-xs font-medium text-muted-foreground">{current.subtitle}</p>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto pr-1">
          {/* Fórmula Matemática Determinística */}
          <div className="rounded-lg bg-secondary/30 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                {tx("Fórmula Determinística", "Deterministic Formula")}
              </span>
              <Badge variant="outline" className="text-xs rounded-lg text-accent border-accent/30">
                {tx("100% Regra de Negócio", "100% Business Rule")}
              </Badge>
            </div>
            <p className="text-xs text-foreground bg-background/80 p-2.5 rounded-lg">
              {current.formula}
            </p>
            <p className="text-xs text-muted-foreground">{current.explanation}</p>
          </div>

          {/* Dados Usados no Cálculo */}
          <div>
            <h3 className="text-xs font-medium text-muted-foreground mb-2">
              {tx("Projeções Trimestrais Relacionadas", "Related Quarterly Projections")}
            </h3>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs font-medium text-muted-foreground">
                      {tx("Trimestre", "Quarter")}
                    </TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground text-right">
                      {tx("Pessimista", "Pessimistic")}
                    </TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground text-right">
                      {tx("Previsto (Base)", "Forecast (Base)")}
                    </TableHead>
                    <TableHead className="text-xs font-medium text-muted-foreground text-right">
                      {tx("Otimista", "Optimistic")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quarterly.map((q) => (
                    <TableRow key={q.quarter} className="border-border">
                      <TableCell className="py-2 text-xs font-medium text-foreground">
                        {formatQuarterLabel(q.quarter)} {referenceYear ?? ""}
                      </TableCell>
                      <TableCell className="py-2 text-xs tabular-nums text-right text-muted-foreground">
                        {formatMoney(Number(q.committed ?? q.pessimistic ?? 0), locale)}
                      </TableCell>
                      <TableCell className="py-2 text-xs tabular-nums text-right font-semibold text-foreground">
                        {formatMoney(Number(q.bestCase ?? q.realistic ?? 0), locale)}
                      </TableCell>
                      <TableCell className="py-2 text-xs tabular-nums text-right text-accent">
                        {formatMoney(Number(q.pipeline ?? q.optimistic ?? 0), locale)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Transparência & Período */}
          <div className="rounded-lg bg-secondary/20 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-medium text-muted-foreground">
            <span>
              {tx("Período Ativo:", "Active Period:")}{" "}
              {periodLabel || tx("Período de Referência", "Reference Period")}
            </span>
            <span>
              {tx(
                "Fonte de dados: PostgreSQL (Lançamentos e Centros Reais)",
                "Data source: PostgreSQL (Real Transactions & Cost Centers)"
              )}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
