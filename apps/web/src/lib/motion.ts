/**
 * Unified KINORA Motion Physics Preset
 * Single source of truth for springs, easings, and viewport triggers
 * so every modal, drawer, pill, and reveal shares the same physical feel.
 */
export const KINORA_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 32,
  mass: 0.9,
};

export const KINORA_SPRING_SOFT = {
  type: "spring" as const,
  stiffness: 240,
  damping: 28,
  mass: 1,
};

export const KINORA_EASE = [0.22, 1, 0.36, 1] as const;

export const KINORA_VIEWPORT = {
  once: true,
  amount: 0.25,
} as const;
