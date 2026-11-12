export function reveal(delay = 0, distance = 28) {
  return {
    initial: { opacity: 0, y: distance },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.14 },
    transition: {
      duration: 0.7,
      delay,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  };
}

export const pageEntrance = {
  initial: { opacity: 0.88 },
  animate: { opacity: 1 },
  transition: { duration: 0.35 },
};
