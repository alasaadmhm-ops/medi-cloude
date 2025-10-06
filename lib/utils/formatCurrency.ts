export default function formatCurrency(
  value: number | string | null | undefined,
  currencySymbol: string = "KWD",
  locale?: string
): string {
  if (value === null || value === undefined) {
    return `${currencySymbol} 0.000`;
  }

  const numericValue = typeof value === "string" ? parseFloat(value) : value;

  if (isNaN(numericValue)) {
    return `${currencySymbol} 0.000`;
  }

  const formatter = new Intl.NumberFormat(locale || "en-US", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
    style: "decimal",
  });

  const formattedNumber = formatter.format(numericValue);

  return `${currencySymbol} ${formattedNumber}`;
}

