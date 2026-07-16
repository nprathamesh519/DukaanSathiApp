const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "₹0";
  return inr.format(value);
}

export function slugify(input: string): string {
  return (
    (input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "shop") +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}
