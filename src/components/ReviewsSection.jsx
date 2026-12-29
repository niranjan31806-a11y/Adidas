import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star, ThumbsUp, CheckCircle2, MessageSquarePlus, X, Camera } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { uploadReviewImage } from '../lib/supabaseClient';
import { EDITORIAL_EASE } from './MotionPrimitives';

export function StarRow({ rating, size = 'sm' }) {
  const cls = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${
            n <= Math.round(rating) ? 'fill-[#18191B] text-[#18191B]' : 'text-[#CFD1D4]'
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
  const [photos, setPhotos] = useState([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState('');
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

  const handlePhotoSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const remaining = Math.max(0, 3 - photos.length);
    if (remaining === 0) {
      setFormError('You can attach up to 3 photos per review.');
      return;
    }
    setFormError('');
    setUploadingPhotos(true);
    const nextUrls = [];
    for (const file of files.slice(0, remaining)) {
      const res = await uploadReviewImage(file);
      if (!res.ok) {
        setFormError(res.error);
      } else {
        nextUrls.push(res.url);
      }
    }
    setUploadingPhotos(false);
    if (nextUrls.length) setPhotos((prev) => [...prev, ...nextUrls].slice(0, 3));
  };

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
      photos,
    });

    setTitle('');
    setComment('');
    setSizePurchased('');
    setPhotos([]);
    setRating(5);
    setFormError('');
    setFormOpen(false);
  };

  const wrapperClass = compact
    ? 'w-full'
    : 'mx-auto max-w-[1440px] border-t border-[#CFD1D4] px-4 py-14 sm:px-6 lg:px-10';

  return (
    <section className={wrapperClass}>
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-micro">Verified Customer Feedback</p>
          <h2 className={compact ? 'mt-1 text-xl font-extrabold uppercase tracking-tight text-[#111214]' : 'mt-1 text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#111214] sm:text-3xl'}>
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
            <div className="rounded-2xl border border-[#18191B] bg-white p-5 sm:p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#111214]">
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
                              ? 'fill-[#18191B] text-[#18191B]'
                              : 'text-[#A3A6AB]'
                          }`}
                        />
                      </motion.button>
                    ))}
                    <span className="ml-2 text-xs font-bold text-[#111214]">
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

                {/* Add Photos to Review */}
                <div className="sm:col-span-2 rounded-xl border border-[#CFD1D4] bg-[#F4F5F6] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="label-micro">Add Photos (Optional)</p>
                      <p className="mt-0.5 text-[11px] text-[#52565C]">
                        Upload up to 3 photos showing fit, color, or texture (max 4 MB each).
                      </p>
                    </div>
                    {photos.length < 3 && (
                      <label className="btn-secondary cursor-pointer py-2 px-4 text-[10px]">
                        <Camera className="h-3.5 w-3.5" />
                        <span>{uploadingPhotos ? 'Uploading...' : `Add Photos (${photos.length}/3)`}</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          disabled={uploadingPhotos}
                          onChange={handlePhotoSelect}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>

                  {photos.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {photos.map((url, idx) => (
                        <div key={`${url}-${idx}`} className="relative h-20 w-20 overflow-hidden rounded-xl border border-[#CFD1D4] bg-white">
                          <img src={url} alt={`Review attachment ${idx + 1}`} className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label="Remove photo"
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#18191B] text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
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
                <button type="submit" disabled={uploadingPhotos} className="btn-primary py-2.5">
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
        <div className={`${compact ? '' : 'lg:col-span-4'} self-start rounded-2xl border border-[#CFD1D4] bg-white p-6`}>
          <div className="flex items-end gap-3">
            <span className="text-5xl font-extrabold leading-none tracking-tight text-[#111214]">
              {distribution.avg}
            </span>
            <div className="pb-1">
              <StarRow rating={Number(distribution.avg)} size="md" />
              <p className="mt-1 text-xs font-medium text-[#52565C]">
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
                  <span className="w-10 shrink-0 font-bold text-[#111214]">{star} Star</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E6E7E9]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      className="h-full rounded-full bg-[#18191B]"
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right font-semibold text-[#52565C]">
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
              className="btn-secondary mt-4 w-full py-2 text-[10px]"
            >
              Show All Star Ratings
            </button>
          )}
        </div>

        {/* Review cards */}
        <div className={compact ? '' : 'lg:col-span-8'}>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#52565C]">
              Showing {displayedReviews.length} {displayedReviews.length === 1 ? 'review' : 'reviews'}
            </p>
            <select
              aria-label="Sort reviews"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-[#CFD1D4] bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#111214] focus:border-[#18191B] focus:outline-none"
            >
              <option value="helpful">Most Helpful</option>
              <option value="newest">Most Recent</option>
              <option value="highest">Highest Rated</option>
            </select>
          </div>

          {displayedReviews.length === 0 ? (
            <div className="rounded-2xl border border-[#CFD1D4] bg-white p-8 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#111214]">
                No reviews for this filter yet
              </p>
              <p className="mt-1 text-xs text-[#52565C]">Be the first to share honest feedback.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {displayedReviews.map((rev) => {
                  const prod = products.find((p) => p.id === rev.productId);
                  const voted = helpfulVotes.includes(rev.id);
                  const revPhotos = Array.isArray(rev.photos) ? rev.photos : [];
                  return (
                    <motion.article
                      key={rev.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                      className="rounded-2xl border border-[#CFD1D4] bg-white p-5 transition-colors hover:border-[#18191B]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <StarRow rating={rev.rating} />
                          <h3 className="mt-1.5 text-sm font-bold text-[#111214]">{rev.title}</h3>
                        </div>
                        <span className="text-[11px] font-medium text-[#6B7076]">{rev.date}</span>
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#2B2D30]">
                        {rev.comment}
                      </p>

                      {/* Attached Review Photos */}
                      {revPhotos.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-2">
                          {revPhotos.map((url, idx) => (
                            <button
                              key={`${rev.id}-p-${idx}`}
                              type="button"
                              onClick={() => setLightboxUrl(url)}
                              className="h-20 w-20 overflow-hidden rounded-xl border border-[#CFD1D4] bg-[#F2F2F2] transition-transform hover:scale-105"
                              aria-label="Enlarge review photo"
                            >
                              <img src={url} alt={`Customer photo ${idx + 1}`} className="h-full w-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEDEF] pt-3">
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#52565C]">
                          <span className="font-bold text-[#111214]">{rev.author}</span>
                          {rev.verified && (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#166534]">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Verified Buyer
                            </span>
                          )}
                          <span>Size: {rev.sizePurchased}</span>
                          {!productId && prod && (
                            <button
                              type="button"
                              onClick={() => setSelectedProductId(prod.id)}
                              className="border-b border-[#6B7076] text-[#111214] hover:border-[#18191B]"
                            >
                              {prod.name}
                            </button>
                          )}
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          onClick={() => toggleHelpful(rev.id)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                            voted
                              ? 'border-[#18191B] bg-[#18191B] text-white'
                              : 'border-[#CFD1D4] bg-white text-[#52565C] hover:border-[#18191B] hover:text-[#111214]'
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

      {/* Fullscreen Photo Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl('')}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl('')}
            aria-label="Close photo preview"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111214]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Review photo enlarged"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[90vw] rounded-2xl border border-white object-contain"
          />
        </div>
      )}
    </section>
  );
}
