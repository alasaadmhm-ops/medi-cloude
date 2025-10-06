import { useTranslations } from "next-intl";
import formatCurrency from "@/lib/utils/formatCurrency";

export function useCurrency() {
  const t = useTranslations();
  const currencySymbol = t("currency");

  const formatWithCurrency = (
    value: number | string | null | undefined,
    locale?: string
  ): string => {
    return formatCurrency(value, currencySymbol, locale);
  };

  return {
    currencySymbol,
    formatCurrency: formatWithCurrency,
  };
}

