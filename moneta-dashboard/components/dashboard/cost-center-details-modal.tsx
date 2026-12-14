"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  AlertCircleIcon,
  EditIcon,
} from "lucide-react";
import { useTransactions } from "@/hooks/use-moneta-api";
import type { CostCenter } from "@/types/api";
import { useLanguage } from "@/providers/language-provider";
import { formatIsoDate, formatMoney, translateKnownEnum } from "@/lib/i18n";

interface CostCenterDetailsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  costCenter: CostCenter | null;
  onEdit: (costCenter: CostCenter) => void;
}

export function CostCenterDetailsModal({
  open,
  onOpenChange,
  costCenter,
  onEdit,
}: CostCenterDetailsModalProps) {
  const { locale, tx } = useLanguage();
  const { data: transactions = [], isLoading: isLoadingTransactions } = useTransactions(
    { categoryId: costCenter?.categoryId },
    Boolean(costCenter)
  );

  if (!costCenter) return null;

  const isOverCeiling = costCenter.usagePct >= 100;
  const isWarning = costCenter.usagePct >= 80 && costCenter.usagePct < 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card border-input rounded-2xl shadow-xl text-foreground max-h-[88vh] flex flex-col p-4 sm:p-6">
        <DialogHeader className="flex flex-row items-center justify-between pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-lg bg-${costCenter.colorToken}`} />
              <DialogTitle className="text-lg font-semibold text-foreground tracking-tight">
                {costCenter.name}
              </DialogTitle>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className="text-xs font-medium rounded-lg border-border">
                {translateKnownEnum(costCenter.kind || "Geral", locale)}
              </Badge>
              <span className="text-xs font-medium text-muted-foreground">
                {tx("Teto Mensal:", "Monthly Ceiling:")} {formatMoney(costCenter.ceiling, locale)}
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            className="min-h-11 sm:min-h-8 rounded-lg text-xs"
            onClick={() => {
              onOpenChange(false);
              onEdit(costCenter);
            }}
          >
            <EditIcon data-icon="inline-start" strokeWidth={1.5} />
            {tx("Editar Perfil", "Edit Profile")}
          </Button>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pt-4">
          {/* Banner de Alerta do Teto */}
          {isOverCeiling ? (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive flex items-center gap-3">
              <AlertCircleIcon className="w-5 h-5 text-destructive shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-xs font-semibold text-destructive">
                  {tx(
                    `Alerta Crítico: Teto Orçamentário Estourado (${costCenter.usagePct}%)`,
                    `Critical Alert: Budget Ceiling Exceeded (${costCenter.usagePct}%)`
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tx(
                    `Os gastos reais superaram o limite estipulado em ${formatMoney(costCenter.spent - costCenter.ceiling, locale)}.`,
                    `Actual spend exceeded the defined ceiling by ${formatMoney(costCenter.spent - costCenter.ceiling, locale)}.`
                  )}
                </p>
              </div>
            </div>
          ) : isWarning ? (
            <div className="p-3 rounded-lg bg-warning/10 text-warning flex items-center gap-3">
              <AlertTriangleIcon className="w-5 h-5 text-warning shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-xs font-semibold text-warning">
                  {tx(
                    `Alerta de Atenção: Próximo ao Teto (${costCenter.usagePct}%)`,
                    `Warning Alert: Near Budget Ceiling (${costCenter.usagePct}%)`
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tx(
                    "O centro de custo ultrapassou a marca de 80% do limite orçamentário.",
                    "This cost center has exceeded 80% of its budget ceiling."
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-accent/10 text-accent flex items-center gap-3">
              <CheckCircle2Icon className="w-5 h-5 text-accent shrink-0" strokeWidth={1.5} />
              <div>
                <p className="text-xs font-semibold text-accent">
                  {tx(
                    `Operação Regular (${costCenter.usagePct}% utilizado)`,
                    `Healthy Operation (${costCenter.usagePct}% used)`
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {tx(
                    `Saldo orçamentário disponível: ${formatMoney(costCenter.ceiling - costCenter.spent, locale)}.`,
                    `Available budget balance: ${formatMoney(costCenter.ceiling - costCenter.spent, locale)}.`
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Cards de Métricas */}
          <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-secondary/30 text-center text-xs">
            <div className="space-y-0.5">
              <span className="text-muted-foreground block text-[11px]">
                {tx("Gasto Real", "Actual Spend")}
              </span>
              <span className="font-bold text-foreground text-sm tabular-nums">
                {formatMoney(costCenter.spent, locale)}
              </span>
            </div>
            <div className="space-y-0.5 border-x border-border/50">
              <span className="text-muted-foreground block text-[11px]">
                {tx("Teto Mensal", "Monthly Ceiling")}
              </span>
              <span className="font-bold text-muted-foreground text-sm tabular-nums">
                {formatMoney(costCenter.ceiling, locale)}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-muted-foreground block text-[11px]">
                {tx("Lançamentos", "Transactions")}
              </span>
              <span className="font-bold text-chart-1 text-sm tabular-nums">
                {costCenter.count} {tx("registros", "records")}
              </span>
            </div>
          </div>

          {/* Liderança / Responsável do Centro */}
          <div className="pt-3 border-t border-border/60">
            <h3 className="text-xs font-semibold text-foreground mb-1">
              {tx("Liderança / Responsável do Centro", "Cost Center Lead / Owner")}
            </h3>
            <p className="text-sm font-medium text-foreground">
              {costCenter.contact?.name || tx("Responsável não atribuído", "No owner assigned")}
            </p>
          </div>

          {/* Lançamentos Recentes no Centro de Custo */}
          <div className="pt-2">
            <h3 className="text-xs font-semibold text-foreground mb-2">
              {tx("Lançamentos Vinculados no Período", "Linked Transactions in Period")}
            </h3>
            {isLoadingTransactions ? (
              <p className="text-xs font-medium text-muted-foreground py-4 text-center">
                {tx("Carregando lançamentos...", "Loading transactions...")}
              </p>
            ) : transactions.length === 0 ? (
              <p className="text-xs font-medium text-muted-foreground py-4 text-center border border-dashed border-border rounded-lg">
                {tx(
                  "Nenhum lançamento registrado nesta categoria.",
                  "No transactions recorded in this category."
                )}
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {transactions.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 bg-secondary/20 rounded-lg flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-medium text-foreground">{item.description}</p>
                      <p className="text-muted-foreground text-xs">
                        {formatIsoDate(item.date, locale)}
                      </p>
                    </div>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatMoney(item.amount, locale)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
