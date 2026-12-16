export const ease = [0.22, 1, 0.36, 1] as const;

export function reveal(delay = 0, distance = 28) {
  return {
    initial: { opacity: 0, y: distance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.14 },
    transition: { duration: 0.7, delay, ease },
  };
}

/** Grupo cuyos hijos entran en cascada; los hijos usan `cascadeItem`. */
export const cascade = (stagger = 0.08, delay = 0) => ({
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, amount: 0.14 },
  variants: { hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } },
});

export const cascadeItem = {
  variants: {
    hidden: { opacity: 0, y: 22 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
  },
};

export const pageEntrance = {
  initial: { opacity: 0.88 },
  animate: { opacity: 1 },
  transition: { duration: 0.35 },
};
