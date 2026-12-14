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
import type { ReportDashboard } from "@/types/api";
import { useLanguage } from "@/providers/language-provider";
import { formatMoney, SHORT_MONTHS } from "@/lib/i18n";

interface ReportSummaryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "monthlySummary" | "savingsRate" | "incomeSources" | "forecastCeiling" | null;
  dashboardData?: ReportDashboard | null;
  periodLabel?: string;
}

export function ReportSummaryModal({
  open,
  onOpenChange,
  type,
  dashboardData,
  periodLabel,
}: ReportSummaryModalProps) {
  const { locale, intlLocale, tx } = useLanguage();

  if (!type) return null;

  const translateMonthLabel = (monthStr: string) => {
    if (locale !== "en") return monthStr;
    const idx = SHORT_MONTHS.pt.findIndex(
      (m) => m.toLowerCase() === monthStr.trim().toLowerCase()
    );
    if (idx !== -1) return SHORT_MONTHS.en[idx];
    return monthStr;
  };

  const modalMeta: Record<
    string,
    { title: string; subtitle: string; description: string }
  > = {
    monthlySummary: {
      title: tx(
        "Demonstrativo: Resumo Mensal Consolidado",
        "Statement: Consolidated Monthly Summary"
      ),
      subtitle: tx(
        "Métricas consolidadas de receitas, despesas e resultado líquido operacional",
        "Consolidated metrics for revenue, expenses, and net operating result"
      ),
      description: tx(
        "Consolidação analítica do mês corrente com base nos lançamentos contábeis registrados na base de dados.",
        "Analytical consolidation of the current month based on accounting transactions recorded in the database."
      ),
    },
    savingsRate: {
      title: tx(
        "Demonstrativo: Taxa de Poupança & Margem",
        "Statement: Savings Rate & Margin"
      ),
      subtitle: tx(
        "Índice de retenção de capital sobre o faturamento bruto",
        "Capital retention ratio over gross revenue"
      ),
      description: tx(
        "Calculado como (Receitas - Despesas) / Receitas. Representa a capacidade de reinvestimento e geração de caixa líquido da empresa.",
        "Calculated as (Revenue - Expenses) / Revenue. Represents the company's reinvestment capacity and net cash generation."
      ),
    },
    incomeSources: {
      title: tx("Demonstrativo: Origem das Receitas", "Statement: Revenue Sources"),
      subtitle: tx(
        "Detalhamento e ponderação das fontes de faturamento e crédito",
        "Breakdown and weighting of billing and credit sources"
      ),
      description: tx(
        "Distribuição percentual e absoluta de todas as entradas financeiras agrupadas por contratos, serviços e rendimentos.",
        "Percentage and absolute distribution of all financial inflows grouped by contracts, services, and yields."
      ),
    },
    forecastCeiling: {
      title: tx(
        "Demonstrativo: Previsão & Aderência ao Teto",
        "Statement: Forecast & Ceiling Adherence"
      ),
      subtitle: tx(
        "Execução orçamentária versus limites teto definidos por centro de custo",
        "Budget execution versus ceiling limits defined per cost center"
      ),
      description: tx(
        "Comparativo entre os valores gastos reais e os tetos estipulados para cada departamento, garantindo compliance orçamentário.",
        "Comparison between actual spend and stipulated ceilings for each department, ensuring budget compliance."
      ),
    },
  };

  const meta = modalMeta[type] || modalMeta.monthlySummary;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card border-input rounded-2xl shadow-xl text-foreground p-4 sm:p-6">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className="border-accent text-accent text-xs rounded-lg">
              {tx("Auditoria Financeira", "Financial Audit")}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {tx("Competência:", "Period:")} {periodLabel || tx("Atual", "Current")}
            </span>
          </div>
          <DialogTitle className="text-base sm:text-lg font-semibold tracking-tight">{meta.title}</DialogTitle>
          <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
        </DialogHeader>

        <div className="space-y-4 my-2 text-sm">
          <div className="p-3 bg-secondary/30 rounded-lg text-xs text-muted-foreground">
            {meta.description}
          </div>

          {/* Conditional content based on card type */}
          {type === "monthlySummary" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-secondary/20 rounded-2xl border border-border">
                  <p className="text-xs font-medium text-muted-foreground">
                    {tx("Receita Bruta", "Gross Revenue")}
                  </p>
                  <p className="text-base font-semibold tabular-nums text-success mt-1">
                    {formatMoney(dashboardData?.monthlyIncome ?? 0, locale)}
                  </p>
                </div>
                <div className="p-3 bg-secondary/20 rounded-2xl border border-border">
                  <p className="text-xs font-medium text-muted-foreground">
                    {tx("Despesas Totais", "Total Expenses")}
                  </p>
                  <p className="text-base font-semibold tabular-nums text-destructive mt-1">
                    {formatMoney(dashboardData?.monthlyExpense ?? 0, locale)}
                  </p>
                </div>
                <div className="p-3 bg-secondary/20 rounded-2xl border border-border">
                  <p className="text-xs font-medium text-muted-foreground">
                    {tx("Resultado Líquido", "Net Result")}
                  </p>
                  <p className="text-base font-semibold tabular-nums text-accent mt-1">
                    {formatMoney(dashboardData?.monthlyBalance ?? 0, locale)}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-xs font-medium text-muted-foreground">
                        {tx("Indicador", "Metric")}
                      </TableHead>
                      <TableHead className="text-xs font-medium text-muted-foreground text-right">
                        {tx("Valor", "Value")}
                      </TableHead>
                      <TableHead className="text-xs font-medium text-muted-foreground text-right">
                        {tx("Status", "Status")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="border-border">
                      <TableCell className="text-xs font-medium">
                        {tx("Margem Operacional", "Operating Margin")}
                      </TableCell>
                      <TableCell className="text-xs text-right tabular-nums">
                        {(dashboardData?.savingsRate ?? 0).toLocaleString(intlLocale, {
                          minimumFractionDigits: 1,
                          maximumFractionDigits: 1,
                        })}
                        %
                      </TableCell>
                      <TableCell className="text-xs text-right">
                        <Badge variant="outline" className="text-success border-success/30 text-xs rounded-lg">
                          {tx("Positiva", "Positive")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                    <TableRow className="border-border">
                      <TableCell className="text-xs font-medium">
                        {tx("Índice de Liquidez", "Liquidity Ratio")}
                      </TableCell>
                      <TableCell className="text-xs text-right tabular-nums">
                        {(dashboardData?.monthlyExpense && dashboardData.monthlyExpense > 0
                          ? (dashboardData.monthlyIncome || 0) / dashboardData.monthlyExpense
                          : 1
                        ).toLocaleString(intlLocale, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                        x
                      </TableCell>
                      <TableCell className="text-xs text-right">
                        <Badge variant="outline" className="text-accent border-accent/30 text-xs rounded-lg">
                          {tx("Saudável", "Healthy")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {type === "savingsRate" && (
            <div className="space-y-3">
              <div className="p-3 bg-secondary/20 rounded-2xl border border-border flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {tx("Taxa de Poupança Vigente", "Current Savings Rate")}
                  </p>
                  <p className="text-xl sm:text-2xl font-bold tabular-nums text-accent mt-1">
                    {(dashboardData?.savingsRate ?? 0).toLocaleString(intlLocale, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                    %
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="text-success border-success/40 text-xs rounded-lg">
                    {tx("Meta Corporativa: 20%+", "Corporate Target: 20%+")}
                  </Badge>
                  <p className="text-xs font-medium text-muted-foreground mt-1">
                    {tx("Superavit operacional", "Operating surplus")}
                  </p>
                </div>
              </div>

              <p className="text-xs font-semibold text-foreground">
                {tx("Histórico Mensal de Retenção:", "Monthly Retention History:")}
              </p>
              <div className="rounded-lg border border-border overflow-hidden max-h-[220px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-xs font-medium text-muted-foreground">
                        {tx("Mês", "Month")}
                      </TableHead>
                      <TableHead className="text-xs font-medium text-muted-foreground text-right">
                        {tx("Taxa Poupança", "Savings Rate")}
                      </TableHead>
                      <TableHead className="text-xs font-medium text-muted-foreground text-right">
                        {tx("Meta Atingida", "Target Met")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(dashboardData?.savingsRateEvolution ?? []).map((item) => (
                      <TableRow key={item.month} className="border-border">
                        <TableCell className="text-xs font-medium">
                          {translateMonthLabel(item.month)}
                        </TableCell>
                        <TableCell className="text-xs text-right font-semibold tabular-nums">
                          {item.rate !== null && item.rate !== undefined
                            ? `${item.rate.toLocaleString(intlLocale, {
                                minimumFractionDigits: 1,
                                maximumFractionDigits: 1,
                              })}%`
                            : "—"}
                        </TableCell>
                        <TableCell className="text-xs text-right">
                          {item.rate === null || item.rate === undefined ? (
                            <span className="text-muted-foreground">—</span>
                          ) : item.rate >= 20 ? (
                            <Badge variant="outline" className="text-success border-success/30 text-xs rounded-lg">
                              {tx("Atingida", "Met")}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-warning border-warning/30 text-xs rounded-lg">
                              {tx("Abaixo", "Below")}
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {type === "incomeSources" && (
            <div className="space-y-3">
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-xs font-medium text-muted-foreground">
                        {tx("Fonte / Contrato", "Source / Contract")}
                      </TableHead>
                      <TableHead className="text-xs font-medium text-muted-foreground text-right">
                        {tx("Valor Consolidado", "Consolidated Value")}
                      </TableHead>
                      <TableHead className="text-xs font-medium text-muted-foreground text-right">
                        {tx("Participação", "Share")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(dashboardData?.revenueSources ?? []).map((src, idx) => {
                      const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
                      const bulletColor = colors[idx % colors.length];
                      return (
                        <TableRow key={src.name} className="border-border">
                          <TableCell className="text-xs font-medium flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-lg"
                              style={{ backgroundColor: bulletColor }}
                            />
                            {src.name}
                          </TableCell>
                        <TableCell className="text-xs text-right font-semibold tabular-nums">
                          {formatMoney(src.amount ?? 0, locale)}
                        </TableCell>
                        <TableCell className="text-xs text-right tabular-nums">
                          <span className="font-medium text-foreground">{src.percentage}%</span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {type === "forecastCeiling" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 bg-secondary/20 rounded-2xl border border-border">
                  <p className="text-xs font-medium text-muted-foreground">
                    {tx("Despesas Realizadas", "Actual Expenses")}
                  </p>
                  <p className="text-base font-semibold tabular-nums text-foreground mt-1">
                    {formatMoney(dashboardData?.totalSpent ?? 0, locale)}
                  </p>
                </div>
                <div className="p-3 bg-secondary/20 rounded-2xl border border-border">
                  <p className="text-xs font-medium text-muted-foreground">
                    {tx("Teto Orçamentário", "Budget Ceiling")}
                  </p>
                  <p className="text-base font-semibold tabular-nums text-accent mt-1">
                    {formatMoney(dashboardData?.totalCeiling ?? 0, locale)}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-secondary/15 rounded-lg text-xs">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-muted-foreground">
                    {tx("Consumo do Teto Consolidado:", "Consolidated Ceiling Usage:")}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {(dashboardData?.totalCeiling && dashboardData.totalCeiling > 0
                      ? ((dashboardData.totalSpent || 0) / dashboardData.totalCeiling) * 100
                      : 0
                    ).toLocaleString(intlLocale, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    })}
                    %
                  </span>
                </div>
                <div className="w-full h-1.5 bg-secondary rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-lg"
                    style={{
                      width: `${Math.min(
                        100,
                        dashboardData?.totalCeiling && dashboardData.totalCeiling > 0
                          ? ((dashboardData.totalSpent || 0) / dashboardData.totalCeiling) * 100
                          : 0
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
