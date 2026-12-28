import { motion } from 'framer-motion';
import { CheckCircle2, Award, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../utils/format';
import { pageTransition } from './MotionPrimitives';

export default function OrderSuccessPage() {
  const { lastOrder, currentUser, navigateTo } = useStore();

  if (!lastOrder) {
    return (
      <section className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="border border-black bg-white p-10">
          <h1 className="text-xl font-extrabold uppercase text-black">No recent order found</h1>
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="btn-primary mt-6"
          >
            Browse Catalog
          </button>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      variants={pageTransition}
      initial="initial"
      animate="animate"
      exit="exit"
      className="mx-auto max-w-2xl px-4 py-16 sm:px-6"
    >
      <div className="border border-black bg-white p-8 sm:p-10">
        <div className="flex h-12 w-12 items-center justify-center bg-black text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <p className="mt-5 label-micro">Order Confirmed</p>
        <h1 className="mt-1 text-3xl font-extrabold uppercase tracking-[-0.02em] text-black">
          Thank you for your purchase
        </h1>
        <p className="mt-2 text-sm text-[#525252]">
          Order <strong className="font-mono text-black">{lastOrder.id}</strong> has been placed and is now being prepared.
        </p>

        {lastOrder.pointsEarned > 0 && (
          <div className="mt-6 flex items-center gap-3 border border-[#166534] bg-[#ECFDF5] p-4 text-xs font-semibold text-[#166534]">
            <Award className="h-5 w-5 shrink-0" />
            <span>
              +{lastOrder.pointsEarned} loyalty points credited to your account!
              {currentUser && ` New balance: ${currentUser.points} points.`}
            </span>
          </div>
        )}

        <div className="mt-6 border-t border-b border-[#E5E5E5] py-5 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#525252]">Payment Method</span>
            <span className="font-bold text-black">{lastOrder.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#525252]">Shipping To</span>
            <span className="max-w-[65%] text-right font-medium text-black">
              {lastOrder.shippingAddress}
            </span>
          </div>
          {lastOrder.pointsUsed > 0 && (
            <div className="flex justify-between text-[#166534]">
              <span>Points Redeemed</span>
              <span className="font-semibold">−{formatCurrency(lastOrder.pointsUsed)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[#E5E5E5] pt-2.5 text-sm font-extrabold text-black">
            <span>Total Paid</span>
            <span>{formatCurrency(lastOrder.total)}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {currentUser && (
            <button
              type="button"
              onClick={() => navigateTo(currentUser.role === 'admin' ? 'admin' : 'account')}
              className="btn-primary flex-1 py-3.5"
            >
              <span>View Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateTo('shop', { category: 'all' })}
            className="btn-secondary flex-1 py-3.5"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </motion.section>
  );
}
