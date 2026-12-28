// Shared crisp, understated motion tokens — zero bouncy/funky effects.
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: EDITORIAL_EASE },
  },
};

export const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.22, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: 'easeIn' } },
};

export const drawerSlideRight = {
  initial: { x: '100%' },
  animate: { x: 0, transition: { duration: 0.32, ease: EDITORIAL_EASE } },
  exit: { x: '100%', transition: { duration: 0.24, ease: EDITORIAL_EASE } },
};

export const modalPanel = {
  initial: { opacity: 0, y: 20, scale: 0.985 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.28, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.985,
    transition: { duration: 0.18, ease: EDITORIAL_EASE },
  },
};

export const cardGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.02,
    },
  },
};

export const cardItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EDITORIAL_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.16, ease: EDITORIAL_EASE },
  },
};

export const shakeAnimation = {
  x: [0, -8, 8, -5, 5, -2, 2, 0],
  transition: { duration: 0.4, ease: 'easeInOut' },
};
