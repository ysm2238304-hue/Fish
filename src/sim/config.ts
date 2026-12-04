export const SIM_CONFIG = {
  /** How long each growth stage lasts, in real milliseconds. */
  stageMs: { egg: 300_000, fry: 900_000, juvenile: 1_800_000 },
  /** Satiety (0-100) lost per millisecond once hatched: empty after 20 hours. */
  satietyDecayPerMs: 100 / (20 * 3_600_000),
  /** How long a starving fish stays only "sick-warned" before anything worse. */
  sickGraceMs: 86_400_000,
  /** Dirt (0-100) a tank gains per millisecond: completely dirty after 12 hours. */
  dirtPerMs: 100 / (12 * 3_600_000),
  /** From this dirt level on, a tank's fish earn half as many coins. */
  dirtSlowThreshold: 70,
  /** The most coins a fish can have waiting, as hours of its own production. */
  coinPoolCapMs: 8 * 3_600_000,
} as const
