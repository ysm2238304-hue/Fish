export const SIM_CONFIG = {
  /** How long each growth stage lasts, in real milliseconds. */
  stageMs: { egg: 300_000, fry: 900_000, juvenile: 1_800_000 },
  /** Satiety (0-100) lost per millisecond once hatched: empty after 20 hours. */
  satietyDecayPerMs: 100 / (20 * 3_600_000),
  /** How long a starving fish stays only "sick-warned" before anything worse. */
  sickGraceMs: 86_400_000,
} as const
