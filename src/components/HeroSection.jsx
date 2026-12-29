import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_EASE } from './MotionPrimitives';

const CATEGORY_CARDS = [
  {
    id: 'footwear',
    title: 'Footwear',
    subtitle: 'Running, Court & Trail',
    image: '/images/shoe-runner.jpg',
    countLabel: 'Performance',
  },
  {
    id: 'men-tshirts',
    title: "Men's T-Shirts",
    subtitle: 'Heavyweight & Training',
    image: '/images/tee-men-black.jpg',
    countLabel: 'Structured',
  },
  {
    id: 'women-tshirts',
    title: "Women's T-Shirts",
    subtitle: 'Studio Jersey & Boxy',
    image: '/images/tee-women-stone.jpg',
    countLabel: 'Matte Finish',
  },
  {
    id: 'jackets',
    title: 'Jackets',
    subtitle: 'Shells & Track Layers',
    image: '/images/jacket-track.jpg',
    countLabel: 'Weather Ready',
  },
];

export default function HeroSection() {
  const { navigateTo } = useStore();

  return (
    <section className="w-full px-4 pt-6 pb-4 sm:px-6 lg:px-10">
      {/* Flat Rounded Editorial Hero Card inspired by reference theme (zero gradients) */}
      <div className="mx-auto max-w-[1440px] overflow-hidden rounded-[24px] border border-[#CFD1D4] bg-[#B8BBC0]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left typography panel */}
          <div className="flex flex-col justify-between p-8 text-[#111214] sm:p-10 lg:col-span-5 lg:p-14">
            <div>
              <motion.span
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#111214]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#D94A1E]" />
                ATHLEX Season 2026
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.05, ease: EDITORIAL_EASE }}
                className="mt-5 text-4xl font-extrabold leading-[1.03] tracking-[-0.03em] text-white sm:text-5xl xl:text-[54px]"
              >
                Engineered For Motion.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.1, ease: EDITORIAL_EASE }}
                className="mt-4 max-w-md text-sm leading-relaxed text-[#222428]"
              >
                Precision athletic footwear, heavyweight essential tees for men and women, and technical outerwear crafted with disciplined minimalism.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.16, ease: EDITORIAL_EASE }}
                className="mt-8 flex flex-wrap gap-3"
              >
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'all' })}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#D94A1E] px-6 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#18191B]"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('shop', { category: 'footwear' })}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2B2D30] px-6 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#18191B]"
                >
                  Explore Footwear
                </button>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.24 }}
              className="mt-10 grid grid-cols-3 gap-3 rounded-2xl bg-[#2B2D30] p-4 text-white"
            >
              <div>
                <p className="text-lg font-extrabold tracking-tight">4</p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#B8BBC0]">Departments</p>
              </div>
              <div>
                <p className="text-lg font-extrabold tracking-tight">4.8</p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#B8BBC0]">Avg Rating</p>
              </div>
              <div>
                <p className="text-lg font-extrabold tracking-tight">30d</p>
                <p className="text-[10px] uppercase tracking-[0.1em] text-[#B8BBC0]">Free Returns</p>
              </div>
            </motion.div>
          </div>

          {/* Right campaign image */}
          <motion.div
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="relative min-h-[340px] bg-[#D9DADC] p-5 sm:p-8 lg:col-span-7 lg:min-h-[500px]"
          >
            <div className="h-full w-full overflow-hidden rounded-[20px] border border-[#CFD1D4] bg-[#F2F2F2]">
              <img
                src="/images/hero-campaign.jpg"
                alt="ATHLEX athlete running in matte black technical windbreaker and running sneakers"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Category Cards */}
      <div className="mx-auto max-w-[1440px] py-12">
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="label-micro">Browse By Department</p>
            <h2 className="mt-1 text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#111214] sm:text-3xl">
              Shop Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#2B2D30] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#18191B]"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((cat, idx) => (
            <motion.button
              key={cat.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.32, delay: idx * 0.05, ease: EDITORIAL_EASE }}
              whileHover={{ y: -4 }}
              onClick={() => navigateTo('shop', { category: cat.id })}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#CFD1D4] bg-white text-left transition-colors hover:border-[#18191B]"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#F2F2F2]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#2B2D30] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                  {cat.countLabel}
                </span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-[0.05em] text-[#111214]">
                    {cat.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6B7076]">{cat.subtitle}</p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6E7E9] text-[#111214] transition-colors group-hover:bg-[#18191B] group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
