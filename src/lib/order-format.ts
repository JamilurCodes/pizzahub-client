const currencyFormatters = new Map<string, Intl.NumberFormat>();

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function currencyFormatter(currency: string) {
  const key = currency.toUpperCase();
  const cached = currencyFormatters.get(key);

  if (cached) return cached;

  let formatter: Intl.NumberFormat;

  try {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: key,
      maximumFractionDigits: 2,
    });
  } catch {
    // Unknown ISO codes fall back to a plain US-dollar label instead of throwing.
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    });
  }

  currencyFormatters.set(key, formatter);
  return formatter;
}

export function formatOrderDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

export function formatOrderPrice(value: number, currency = "USD") {
  return currencyFormatter(currency).format(value);
}
