import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star, ThumbsUp, CheckCircle2, MessageSquarePlus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_EASE } from './MotionPrimitives';

export function StarRow({ rating, size = 'sm' }) {
  const cls = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= Math.round(rating) ? 'fill-black text-black' : 'text-[#D4D4D4]'
          }`}
        />
      ))}
    </div>
  );
}

export default function ReviewsSection({ productId = null, compact = false }) {
  const {
    reviews,
    products,
    currentUser,
    helpfulVotes,
    addReview,
    toggleHelpful,
    setSelectedProductId,
  } = useStore();

  const [starFilter, setStarFilter] = useState(0);
  const [sortBy, setSortBy] = useState('helpful');
  const [formOpen, setFormOpen] = useState(false);

  // Review form state
  const [targetProductId, setTargetProductId] = useState(productId || products[0]?.id || '');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [author, setAuthor] = useState(currentUser?.name || '');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [sizePurchased, setSizePurchased] = useState('');
  const [formError, setFormError] = useState('');

  const scopedReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (r.status !== 'approved') return false;
      if (productId && r.productId !== productId) return false;
      return true;
    });
  }, [reviews, productId]);

  const distribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    scopedReviews.forEach((r) => {
      counts[r.rating] = (counts[r.rating] || 0) + 1;
    });
    const total = scopedReviews.length || 1;
    const avg =
      scopedReviews.length > 0
        ? (scopedReviews.reduce((acc, r) => acc + r.rating, 0) / scopedReviews.length).toFixed(1)
        : '0.0';
    return { counts, total: scopedReviews.length, pctBase: total, avg };
  }, [scopedReviews]);

  const displayedReviews = useMemo(() => {
    const filtered = starFilter
      ? scopedReviews.filter((r) => r.rating === starFilter)
      : scopedReviews;
    if (sortBy === 'newest') {
      return [...filtered].sort((a, b) => b.date.localeCompare(a.date));
    }
    if (sortBy === 'highest') {
      return [...filtered].sort((a, b) => b.rating - a.rating);
    }
    return [...filtered].sort((a, b) => b.helpful - a.helpful);
  }, [scopedReviews, starFilter, sortBy]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const chosenPid = productId || targetProductId;
    if (!chosenPid) return setFormError('Please select a product.');
    if (!author.trim()) return setFormError('Please enter your name.');
    if (!title.trim()) return setFormError('Please add a short headline for your review.');
    if (comment.trim().length < 12) {
      return setFormError('Please write at least 12 characters sharing your experience.');
    }

    addReview({
      productId: chosenPid,
      author,
      rating,
      title,
      comment,
      sizePurchased: sizePurchased || 'Standard',
    });

    setTitle('');
    setComment('');
    setSizePurchased('');
    setRating(5);
    setFormError('');
    setFormOpen(false);
  };

  const wrapperClass = compact
    ? 'w-full'
    : 'mx-auto max-w-[1440px] border-t border-[#E5E5E5] px-4 py-14 sm:px-6 lg:px-10';

  return (
    <section className={wrapperClass}>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-micro">Verified Customer Feedback</p>
          <h2 className={compact ? 'mt-1 text-xl font-extrabold uppercase tracking-tight text-black' : 'mt-1 text-2xl font-extrabold uppercase tracking-[-0.02em] text-black sm:text-3xl'}>
            {productId ? 'Customer Reviews' : 'Community Reviews'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            if (currentUser?.name && !author) setAuthor(currentUser.name);
            setFormOpen((v) => !v);
          }}
          className={formOpen ? 'btn-secondary py-2.5' : 'btn-primary py-2.5'}
        >
          {formOpen ? (
            <>
              <X className="h-3.5 w-3.5" /> Close Form
            </>
          ) : (
            <>
              <MessageSquarePlus className="h-3.5 w-3.5" /> Write a Review
            </>
          )}
        </button>
      </div>

      {/* Expandable Write a Review Form */}
      <AnimatePresence>
        {formOpen && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            onSubmit={handleSubmit}
            className="mb-8 overflow-hidden"
          >
            <div className="border border-black bg-[#F5F5F5] p-5 sm:p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-black">
                Share Your Product Review
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {!productId && (
                  <div className="sm:col-span-2">
                    <label htmlFor="rev-product" className="label-micro mb-1.5 block">
                      Product
                    </label>
                    <select
                      id="rev-product"
                      value={targetProductId}
                      onChange={(e) => setTargetProductId(e.target.value)}
                      className="input-field"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.categoryLabel} — {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="rev-author" className="label-micro mb-1.5 block">
                    Your Name
                  </label>
                  <input
                    id="rev-author"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Jordan Smith"
                    className="input-field"
                  />
                </div>

                <div>
                  <label htmlFor="rev-size" className="label-micro mb-1.5 block">
                    Size Purchased (Optional)
                  </label>
                  <input
                    id="rev-size"
                    type="text"
                    value={sizePurchased}
                    onChange={(e) => setSizePurchased(e.target.value)}
                    placeholder="e.g. UK 9 or M"
                    className="input-field"
                  />
                </div>

                <div className="sm:col-span-2">
                  <span className="label-micro mb-1.5 block">Overall Rating</span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <motion.button
                        key={n}
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        onMouseEnter={() => setHoverRating(n)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(n)}
                        className="p-1"
                        aria-label={`Rate ${n} stars`}
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${
                            n <= (hoverRating || rating)
                              ? 'fill-black text-black'
                              : 'text-[#A3A3A3]'
                          }`}
                        />
                      </motion.button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-black">
                      {rating} / 5
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="rev-title" className="label-micro mb-1.5 block">
                    Review Headline
                  </label>
                  <input
                    id="rev-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Summarize fit, quality, or performance"
                    className="input-field"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="rev-comment" className="label-micro mb-1.5 block">
                    Review Details
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell other shoppers how this product fits and performs..."
                    className="input-field resize-none"
                  />
                </div>
              </div>

              {formError && (
                <p className="mt-3 text-xs font-semibold text-[#991B1B]">{formError}</p>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="btn-secondary py-2.5"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2.5">
                  Publish Review
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Summary + List layout */}
      <div className={`grid grid-cols-1 gap-8 ${compact ? '' : 'lg:grid-cols-12'}`}>
        {/* Breakdown Panel */}
        <div className={`${compact ? '' : 'lg:col-span-4'} border border-[#E5E5E5] bg-[#F5F5F5] p-6 self-start`}>
          <div className="flex items-end gap-3">
            <span className="text-5xl font-extrabold leading-none tracking-tight text-black">
              {distribution.avg}
            </span>
            <div className="pb-1">
              <StarRow rating={Number(distribution.avg)} size="md" />
              <p className="mt-1 text-xs font-medium text-[#525252]">
                Based on {distribution.total} {distribution.total === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = distribution.counts[star] || 0;
              const pct = Math.round((count / distribution.pctBase) * 100);
              const active = starFilter === star;
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStarFilter(active ? 0 : star)}
                  className={`flex w-full items-center gap-3 text-left text-xs transition-opacity ${
                    starFilter && !active ? 'opacity-45 hover:opacity-80' : ''
                  }`}
                >
                  <span className="w-10 shrink-0 font-bold text-black">{star} Star</span>
                  <div className="h-2 flex-1 bg-[#E5E5E5]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      className="h-full bg-black"
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right font-semibold text-[#525252]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {starFilter > 0 && (
            <button
              type="button"
              onClick={() => setStarFilter(0)}
              className="mt-4 w-full border border-black bg-white py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-black hover:bg-black hover:text-white transition-colors"
            >
              Show All Star Ratings
            </button>
          )}
        </div>

        {/* Review cards */}
        <div className={compact ? '' : 'lg:col-span-8'}>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#525252]">
              Showing {displayedReviews.length} {displayedReviews.length === 1 ? 'review' : 'reviews'}
            </p>
            <select
              aria-label="Sort reviews"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-[#D4D4D4] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-black focus:border-black focus:outline-none"
            >
              <option value="helpful">Most Helpful</option>
              <option value="newest">Most Recent</option>
              <option value="highest">Highest Rated</option>
            </select>
          </div>

          {displayedReviews.length === 0 ? (
            <div className="border border-[#E5E5E5] bg-white p-8 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-black">
                No reviews for this filter yet
              </p>
              <p className="mt-1 text-xs text-[#525252]">Be the first to share honest feedback.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {displayedReviews.map((rev) => {
                  const prod = products.find((p) => p.id === rev.productId);
                  const voted = helpfulVotes.includes(rev.id);
                  return (
                    <motion.article
                      key={rev.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                      className="border border-[#E5E5E5] bg-white p-5 transition-colors hover:border-[#A3A3A3]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <StarRow rating={rev.rating} />
                          <h3 className="mt-1.5 text-sm font-bold text-black">{rev.title}</h3>
                        </div>
                        <span className="text-[11px] font-medium text-[#767677]">{rev.date}</span>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#333333]">
                        {rev.comment}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0F0F0] pt-3">
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#525252]">
                          <span className="font-bold text-black">{rev.author}</span>
                          {rev.verified && (
                            <span className="inline-flex items-center gap-1 text-[#166534] font-semibold">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Verified Buyer
                            </span>
                          )}
                          <span>Size: {rev.sizePurchased}</span>
                          {!productId && prod && (
                            <button
                              type="button"
                              onClick={() => setSelectedProductId(prod.id)}
                              className="border-b border-[#767677] text-black hover:border-black"
                            >
                              {prod.name}
                            </button>
                          )}
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          onClick={() => toggleHelpful(rev.id)}
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            voted
                              ? 'border-black bg-black text-white'
                              : 'border-[#D4D4D4] bg-white text-[#525252] hover:border-black hover:text-black'
                          }`}
                        >
                          <ThumbsUp className="h-3 w-3" />
                          <span>Helpful ({rev.helpful})</span>
                        </motion.button>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
