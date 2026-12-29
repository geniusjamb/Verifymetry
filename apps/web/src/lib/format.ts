import { formatNgnFromKobo } from "@verifyme/shared";

export function money(amountMinor?: number | null) {
  if (amountMinor == null) return "—";
  return formatNgnFromKobo(amountMinor);
}
