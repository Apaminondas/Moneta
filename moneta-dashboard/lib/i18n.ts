export type Locale = "pt" | "en";

export const LOCALE_STORAGE_KEY = "moneta-locale";

export const SHORT_MONTHS: Record<Locale, readonly string[]> = {
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};

export const LONG_MONTHS: Record<Locale, readonly string[]> = {
  pt: [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

export function getIntlLocale(locale: Locale): string {
  return locale === "en" ? "en-US" : "pt-BR";
}

export function tx(locale: Locale, pt: string, en: string): string {
  return locale === "en" ? en : pt;
}

export function formatMoney(value: number, locale: Locale = "pt"): string {
  return new Intl.NumberFormat(getIntlLocale(locale), {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatCompactMoney(value: number, locale: Locale = "pt"): string {
  return `R$ ${Math.round(value).toLocaleString(getIntlLocale(locale))}`;
}

export function formatIsoDate(isoDate?: string | null, locale: Locale = "pt"): string {
  if (!isoDate) return "—";
  if (isoDate.includes("-")) {
    const [year, month, day] = isoDate.split("-");
    if (year && month && day) {
      return locale === "en" ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
    }
  }
  return isoDate;
}

export function translateKnownEnum(value: string | null | undefined, locale: Locale): string {
  if (!value) return "—";
  if (locale === "pt") return value;
  const map: Record<string, string> = {
    // Transaction types & stages
    INCOME: "Income",
    EXPENSE: "Expense",
    Receita: "Income",
    Receitas: "Income",
    Despesa: "Expense",
    Despesas: "Expenses",
    Crédito: "Credit",
    Débito: "Debit",
    // Statuses
    COMPLETED: "Completed",
    PENDING: "Pending",
    CANCELED: "Canceled",
    Confirmado: "Completed",
    Pendente: "Pending",
    Cancelado: "Canceled",
    // Category / budget types
    FIXED: "Fixed",
    VARIABLE: "Variable",
    INVESTMENT: "Investment",
    SERVICE: "Service",
    SUBSCRIPTION: "Subscription",
    Fixo: "Fixed",
    Variável: "Variable",
    Investimento: "Investment",
    Serviço: "Service",
    Assinatura: "Subscription",
    // Account types & tiers
    Banco: "Bank",
    Investimentos: "Investments",
    Cartão: "Card",
    Caixa: "Cash",
    Principal: "Primary",
    Reserva: "Reserve",
    Secundária: "Secondary",
    // Risk / status labels
    Crítico: "Critical",
    Atenção: "Warning",
    Saudável: "Healthy",
    Estourado: "Exceeded",
    "No Limite": "On Track",
    "Em Alerta": "At Risk",
    Alto: "High",
    Médio: "Medium",
    Baixo: "Low",
    Geral: "General",
  };
  return map[value] ?? value;
}
