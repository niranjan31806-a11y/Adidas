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
    countLabel: 'Performance Series',
  },
  {
    id: 'men-tshirts',
    title: "Men's T-Shirts",
    subtitle: 'Heavyweight & Training',
    image: '/images/tee-men-black.jpg',
    countLabel: 'Structured Fit',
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
    <section className="w-full bg-white">
      {/* Split Architectural Hero — flat solid surfaces, zero gradients */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 border-b border-[#E5E5E5] lg:grid-cols-12">
        <div className="flex flex-col justify-center bg-black px-6 py-14 text-white sm:px-10 lg:col-span-5 lg:px-14 lg:py-20">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
            className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A3A3A3]"
          >
            Season 2026 Collection
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: EDITORIAL_EASE }}
            className="mt-4 text-4xl font-extrabold uppercase leading-[1.02] tracking-[-0.03em] sm:text-5xl xl:text-6xl"
          >
            Built for clean movement.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.12, ease: EDITORIAL_EASE }}
            className="mt-5 max-w-md text-sm leading-relaxed text-[#D4D4D4]"
          >
            Discover engineered footwear, heavyweight cotton t-shirts for men and women, and weatherproof technical jackets — designed with disciplined minimalism.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.18, ease: EDITORIAL_EASE }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <button
              type="button"
              onClick={() => navigateTo('shop', { category: 'all' })}
              className="group inline-flex items-center gap-2.5 bg-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-black transition-colors hover:bg-[#E5E5E5]"
            >
              <span>Shop Collection</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('shop', { category: 'footwear' })}
              className="inline-flex items-center gap-2 border border-white px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-white hover:text-black"
            >
              Explore Footwear
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            className="mt-10 grid grid-cols-3 gap-4 border-t border-[#2E2E2E] pt-6"
          >
            <div>
              <p className="text-lg font-extrabold tracking-tight">4</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#A3A3A3]">Categories</p>
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight">4.8</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#A3A3A3]">Avg Rating</p>
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight">30d</p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#A3A3A3]">Free Returns</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
          className="relative min-h-[340px] overflow-hidden bg-[#ECECEC] lg:col-span-7 lg:min-h-[540px]"
        >
          <img
            src="/images/hero-campaign.jpg"
            alt="Athlete running in matte black technical windbreaker and black-and-white running sneakers"
            className="h-full w-full object-cover object-center"
          />
        </motion.div>
      </div>

      {/* Category Separation Grid */}
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="label-micro">Browse By Department</p>
            <h2 className="mt-1 text-2xl font-extrabold uppercase tracking-[-0.02em] text-black sm:text-3xl">
              Shop Categories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-black"
          >
            <span className="border-b border-black pb-0.5">View All Products</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((cat, idx) => (
            <motion.button
              key={cat.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06, ease: EDITORIAL_EASE }}
              whileHover={{ y: -4 }}
              onClick={() => navigateTo('shop', { category: cat.id })}
              className="group flex flex-col border border-[#E5E5E5] bg-white text-left transition-colors hover:border-black"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#F2F2F2]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-black border border-[#E5E5E5]">
                  {cat.countLabel}
                </span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-[0.06em] text-black">
                    {cat.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#666666]">{cat.subtitle}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-black transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
