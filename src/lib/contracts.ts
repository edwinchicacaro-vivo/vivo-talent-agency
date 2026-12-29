import type { Contract } from "@/lib/types";

export function daysUntil(dateStr: string | null | undefined) {
  if (!dateStr) return null;
  const end = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - today.getTime()) / 86_400_000);
}

export function isExpired(contract: Contract) {
  const days = daysUntil(contract.end_date);
  return days !== null && days < 0;
}

export function isExpiringSoon(contract: Contract) {
  const days = daysUntil(contract.end_date);
  if (days === null) return false;
  return days >= 0 && days <= (contract.alert_days ?? 30);
}

export function isActive(contract: Contract) {
  const days = daysUntil(contract.end_date);
  return days === null || days >= 0;
}

export function currentContract(contracts: Contract[]) {
  const active = contracts
    .filter((contract) => {
      const days = daysUntil(contract.end_date);
      return days === null || days >= 0;
    })
    .sort((a, b) => (a.end_date || "").localeCompare(b.end_date || ""));
  return active[0] ?? contracts[0] ?? null;
}
