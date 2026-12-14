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
import type { AccountSummary, Account } from "@/types/api";
import { useLanguage } from "@/providers/language-provider";
import { formatMoney, translateKnownEnum } from "@/lib/i18n";

interface AccountBreakdownModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  metricType: "total" | "balance" | "regularity" | "transactions" | null;
  summary?: AccountSummary | null;
  accounts?: Account[];
}

export function AccountBreakdownModal({
  open,
  onOpenChange,
  metricType,
  summary,
  accounts = [],
}: AccountBreakdownModalProps) {
  const { locale, tx } = useLanguage();

  if (!metricType) return null;

  const metricTitles: Record<string, { title: string; subtitle: string; formula: string }> = {
    total: {
      title: tx("Detalhamento: Total de Contas", "Breakdown: Total Accounts"),
      subtitle: tx(
        `${summary?.totalAccounts ?? accounts.length} contas ativas cadastradas no sistema`,
        `${summary?.totalAccounts ?? accounts.length} active accounts registered in the system`
      ),
      formula: tx(
        "Total de Contas = contagem de registros em 'accounts' com 'archived_at IS NULL'.",
        "Total Accounts = count of records in 'accounts' where 'archived_at IS NULL'."
      ),
    },
    balance: {
      title: tx("Detalhamento: Saldo Acumulado", "Breakdown: Accumulated Balance"),
      subtitle: tx(
        `${formatMoney(summary?.accumulatedBalance ?? 0, locale)} consolidado`,
        `${formatMoney(summary?.accumulatedBalance ?? 0, locale)} consolidated`
      ),
      formula: tx(
        "Saldo Acumulado = ∑(saldo_inicial + receitas_vinculadas - despesas_vinculadas).",
        "Accumulated Balance = ∑(opening_balance + linked_income - linked_expenses)."
      ),
    },
    regularity: {
      title: tx("Detalhamento: Índice de Regularidade", "Breakdown: Regularity Index"),
      subtitle: tx(
        `${summary?.regularityIndex ?? 0}% média de pontualidade e movimentação`,
        `${summary?.regularityIndex ?? 0}% average punctuality and activity`
      ),
      formula: tx(
        "Índice de Regularidade = média ponderada baseada no recuo da última transação (dias) e frequência de operações.",
        "Regularity Index = weighted average based on days since last transaction and operation frequency."
      ),
    },
    transactions: {
      title: tx("Detalhamento: Lançamentos Ativos", "Breakdown: Active Transactions"),
      subtitle: tx(
        `${summary?.activeTransactions ?? 0} lançamentos vinculados às contas`,
        `${summary?.activeTransactions ?? 0} transactions linked to accounts`
      ),
      formula: tx(
        "Lançamentos Ativos = contagem de transações com 'account_id' associado à respectiva conta.",
        "Active Transactions = count of transactions with 'account_id' linked to the respective account."
      ),
    },
  };

  const current = metricTitles[metricType];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-card border-input rounded-2xl shadow-xl text-foreground max-h-[85vh] flex flex-col p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            {current?.title}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">{current?.subtitle}</p>
        </DialogHeader>

        {/* Banner com a Fórmula Determinística */}
        <div className="p-3 rounded-lg bg-secondary/30 text-xs text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">
            {tx("Fórmula e Metodologia:", "Formula & Methodology:")}
          </p>
          <p className="">{current?.formula}</p>
        </div>

        {/* Tabela de Contas com Valores */}
        <div className="flex-1 overflow-y-auto mt-2">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-foreground">
                  {tx("Conta / Beneficiário", "Account / Beneficiary")}
                </TableHead>
                <TableHead className="text-foreground">{tx("Nível", "Tier")}</TableHead>
                <TableHead className="text-right text-foreground">
                  {metricType === "transactions"
                    ? tx("Lançamentos", "Transactions")
                    : tx("Saldo / Movimento", "Balance / Activity")}
                </TableHead>
                <TableHead className="text-right text-foreground">
                  {tx("Regularidade", "Regularity")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                    {tx(
                      "Nenhuma conta cadastrada para compor o índice.",
                      "No accounts registered to compose this metric."
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                accounts.map((acc) => {
                  const breakdownItem = summary?.breakdown?.find((b) => b.accountId === acc.id);
                  const displayValue = breakdownItem ? breakdownItem.value : acc.movement;

                  return (
                    <TableRow key={acc.id} className="border-border hover:bg-secondary/20">
                      <TableCell className="font-medium">
                        <div>
                          <p className="text-foreground">{acc.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {acc.segment
                              ? translateKnownEnum(acc.segment, locale)
                              : tx("Geral", "General")}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs border-border">
                          {translateKnownEnum(acc.tier, locale)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {metricType === "transactions" ? (
                          <span className="font-medium text-foreground">
                            {acc.transactionCount} {tx("itens", "items")}
                          </span>
                        ) : (
                          <span
                            className={
                              displayValue >= 0 ? "text-accent" : "text-destructive"
                            }
                          >
                            {formatMoney(displayValue, locale)}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        <span className="font-semibold text-warning">
                          {acc.regularityPct}%
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
