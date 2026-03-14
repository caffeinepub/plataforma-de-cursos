import type { Variant_Beginner_Advanced_Intermediate } from "../backend.d";

export function formatPrice(priceInCents: bigint): string {
  if (priceInCents === BigInt(0)) return "Gratis";
  const amount = Number(priceInCents) / 100;
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDuration(minutes: bigint): string {
  const m = Number(minutes);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0 ? `${h}h ${rem}min` : `${h}h`;
}

export function translateLevel(
  level: Variant_Beginner_Advanced_Intermediate,
): string {
  const map: Record<string, string> = {
    Beginner: "Principiante",
    Intermediate: "Intermedio",
    Advanced: "Avanzado",
  };
  return map[level] ?? level;
}

export function levelColor(
  level: Variant_Beginner_Advanced_Intermediate,
): string {
  const map: Record<string, string> = {
    Beginner: "bg-green-100 text-green-800 hover:bg-green-100",
    Intermediate: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    Advanced: "bg-red-100 text-red-800 hover:bg-red-100",
  };
  return map[level] ?? "";
}

export function formatDate(time: bigint): string {
  return new Date(Number(time) / 1_000_000).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
