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
import type { BudgetResponse, CostCenter } from "@/types/api";
import { useLanguage } from "@/providers/language-provider";
import { formatMoney, translateKnownEnum } from "@/lib/i18n";

interface CostCenterBreakdownModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  metricType: "spend" | "transactions" | "adherence" | null;
  budget?: BudgetResponse | null;
}

export function CostCenterBreakdownModal({
  open,
  onOpenChange,
  metricType,
  budget,
}: CostCenterBreakdownModalProps) {
  const { locale, tx } = useLanguage();

  if (!metricType) return null;

  const metricTitles: Record<string, { title: string; subtitle: string; formula: string }> = {
    spend: {
      title: tx("Detalhamento: Gasto Consolidado", "Breakdown: Consolidated Spend"),
      subtitle: tx(
        `${formatMoney(budget?.consolidatedSpend ?? 0, locale)} total consolidado no período`,
        `${formatMoney(budget?.consolidatedSpend ?? 0, locale)} consolidated total in period`
      ),
      formula: tx(
        "Gasto Consolidado = ∑(despesas de todas as categorias/centros de custo no período).",
        "Consolidated Spend = ∑(expenses across all categories/cost centers in the period)."
      ),
    },
    transactions: {
      title: tx("Detalhamento: Total de Lançamentos", "Breakdown: Total Transactions"),
      subtitle: tx(
        `${budget?.transactionCount ?? 0} lançamentos de despesa computados`,
        `${budget?.transactionCount ?? 0} expense transactions recorded`
      ),
      formula: tx(
        "Total de Lançamentos = ∑(contagem de despesas registradas no período).",
        "Total Transactions = ∑(count of expenses recorded in the period)."
      ),
    },
    adherence: {
      title: tx("Detalhamento: Aderência Média ao Teto", "Breakdown: Average Ceiling Adherence"),
      subtitle: tx(
        `${budget?.avgCeilingAdherence ?? 0}% média de utilização dos tetos orçamentários`,
        `${budget?.avgCeilingAdherence ?? 0}% average budget ceiling utilization`
      ),
      formula: tx(
        "Aderência Média = média(gasto_real / teto_mensal * 100) para centros com teto > 0.",
        "Average Adherence = avg(actual_spend / monthly_ceiling * 100) for centers with ceiling > 0."
      ),
    },
  };

  const current = metricTitles[metricType];
  const costCenters: CostCenter[] = budget?.costCenters || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card border-input rounded-2xl shadow-xl text-foreground max-h-[85vh] flex flex-col p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-foreground tracking-tight">
            {current?.title}
          </DialogTitle>
          <p className="text-xs font-medium text-muted-foreground">{current?.subtitle}</p>
        </DialogHeader>

        {/* Banner de Metodologia e Fórmula */}
        <div className="p-3 rounded-lg bg-secondary/30 text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">
            {tx("Fórmula e Metodologia:", "Formula & Methodology:")}
          </p>
          <p className="text-xs">{current?.formula}</p>
        </div>

        {/* Tabela de Centros de Custo */}
        <div className="flex-1 overflow-y-auto mt-2">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-xs font-medium text-muted-foreground">
                  {tx("Centro de Custo", "Cost Center")}
                </TableHead>
                <TableHead className="text-xs font-medium text-muted-foreground">
                  {tx("Tipo", "Type")}
                </TableHead>
                <TableHead className="text-right text-xs font-medium text-muted-foreground">
                  {tx("Gasto Real", "Actual Spend")}
                </TableHead>
                <TableHead className="text-right text-xs font-medium text-muted-foreground">
                  {tx("Teto Mensal", "Monthly Ceiling")}
                </TableHead>
                <TableHead className="text-right text-xs font-medium text-muted-foreground">
                  {tx("Uso (%)", "Usage (%)")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {costCenters.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-xs font-medium text-muted-foreground">
                    {tx("Nenhum centro de custo encontrado.", "No cost centers found.")}
                  </TableCell>
                </TableRow>
              ) : (
                costCenters.map((cc) => (
                  <TableRow key={cc.categoryId} className="border-border hover:bg-secondary/20">
                    <TableCell className="font-medium text-foreground text-xs sm:text-sm">
                      {cc.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-medium rounded-lg border-border">
                        {translateKnownEnum(cc.kind || "Geral", locale)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-foreground font-semibold tabular-nums text-xs sm:text-sm">
                      {formatMoney(cc.spent, locale)}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums text-xs sm:text-sm">
                      {formatMoney(cc.ceiling, locale)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-xs sm:text-sm">
                      <span
                        className={
                          cc.usagePct >= 100
                            ? "text-destructive font-bold"
                            : cc.usagePct >= 80
                            ? "text-warning font-semibold"
                            : "text-accent font-medium"
                        }
                      >
                        {cc.usagePct}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
