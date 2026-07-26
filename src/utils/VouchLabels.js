export const VOUCH_TIERS = [
  { threshold: 0, label: "Bronze" },
  { threshold: 10, label: "Silver" },
  { threshold: 25, label: "Gold" },
  { threshold: 50, label: "Platinum" },
  { threshold: 100, label: "Diamond" },
];

export function getVouchLabel(count) {
  let current = VOUCH_TIERS[0];
  let next = null;

  for (let i = 0; i < VOUCH_TIERS.length; i++) {
    if (count >= VOUCH_TIERS[i].threshold) {
      current = VOUCH_TIERS[i];
      next = VOUCH_TIERS[i + 1] || null;
    }
  }

  return {
    label: current.label,
    next,
    vouchesToNext: next ? next.threshold - count : null,
  };
}