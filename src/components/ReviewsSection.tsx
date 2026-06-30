import { useState, useEffect, FormEvent } from "react";
import { Review, CAKE_FLAVORS } from "../types";
import { Star, MessageSquare, Sparkles, Filter, Loader2, ThumbsUp } from "lucide-react";

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filterFlavor, setFilterFlavor] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [formName, setFormName] = useState("");
  const [formRating, setFormRating] = useState<number>(5);
  const [formFlavor, setFormFlavor] = useState<string>(CAKE_FLAVORS[0]);
  const [formComment, setFormComment] = useState("");
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/reviews");
      const data = await res.json();
      if (data.success) {
        setReviews(data.reviews);
      }
    } catch (e) {
      console.error("Error loading reviews", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleRatingHover = (starRating: number) => {
    // optional hover effect
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess(false);

    if (!formName.trim()) return setFormError("Please enter your name");
    if (!formComment.trim()) return setFormError("Please leave a comment");

    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          rating: formRating,
          comment: formComment,
          cakeFlavor: formFlavor
        })
      });

      const data = await res.json();
      if (data.success) {
        setFormSuccess(true);
        setFormName("");
        setFormComment("");
        setFormRating(5);
        fetchReviews(); // reload reviews
      } else {
        throw new Error(data.message || "Failed to submit review");
      }
    } catch (error: any) {
      setFormError(error.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  // Compute analytics
  const filteredReviews = filterFlavor === "all" 
    ? reviews 
    : reviews.filter(r => r.cakeFlavor === filterFlavor);

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "5.0";

  const starCounts = [0, 0, 0, 0, 0]; // index 0 for 5 star, 4 for 1 star
  reviews.forEach(r => {
    const idx = 5 - Math.round(r.rating);
    if (idx >= 0 && idx < 5) starCounts[idx]++;
  });

  return (
    <section id="reviews" className="bg-slate-950 py-20 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold uppercase tracking-wider">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Customer Testimonials</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif text-slate-100">
            Endorsed by Gourmands
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Real customer insights direct from the database. Read what cake aficionados say about our flavors, or submit your own review.
          </p>
        </div>

        {/* Reviews Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Stats Breakdown Column */}
          <div className="lg:col-span-4 bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-6">
            <div className="text-center space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500 font-mono">Verified Score</span>
              <div className="text-5xl font-black text-slate-100">{averageRating}</div>
              
              {/* Stars */}
              <div className="flex justify-center gap-1 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star 
                    key={s} 
                    className={`w-5 h-5 ${Number(averageRating) >= s ? "fill-amber-400 text-amber-400" : "text-slate-700"}`} 
                  />
                ))}
              </div>

              <div className="text-xs text-slate-400 pt-1">Based on {reviews.length} customer reviews</div>
            </div>

            {/* Progress Bars */}
            <div className="space-y-3 pt-2">
              {[5, 4, 3, 2, 1].map((stars, idx) => {
                const count = starCounts[idx];
                const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                return (
                  <div key={stars} className="flex items-center gap-3 text-xs">
                    <span className="w-8 font-semibold text-slate-400 text-right">{stars} star</span>
                    <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-slate-500 text-left font-mono">{count}</span>
                  </div>
                );
              })}
            </div>

            <div className="h-px bg-slate-900" />

            {/* Submit review CTA */}
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900/80 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Savor our recipe?
              </div>
              <p className="text-slate-400 leading-relaxed">
                Your feedback triggers real-time updates for our culinary team. Drop a review of your cake order to help keep our standards high.
              </p>
            </div>
          </div>

          {/* Active Review Stream & Form Form */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Filter and Stream header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/30 p-4 border border-slate-900 rounded-2xl">
              <div className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Filter className="w-4.5 h-4.5 text-amber-500" />
                Filter Reviews
              </div>
              <select
                value={filterFlavor}
                onChange={(e) => setFilterFlavor(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 transition cursor-pointer"
              >
                <option value="all">All Confections ({reviews.length})</option>
                {CAKE_FLAVORS.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            {/* Stream */}
            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-2">
                  <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                  <span className="text-xs text-slate-400">Loading reviews...</span>
                </div>
              ) : filteredReviews.length === 0 ? (
                <div className="text-center py-16 bg-slate-900/20 border border-dashed border-slate-900 rounded-2xl text-slate-500 text-sm">
                  No verified reviews for this flavor yet. Be the first to leave one below!
                </div>
              ) : (
                filteredReviews.map((review) => (
                  <div 
                    key={review.id} 
                    className="py-4 pl-5 border-l border-amber-500 bg-slate-900/10 space-y-3 transition-all hover:bg-slate-900/20"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">— {review.name}</h4>
                        <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest font-mono">
                          {review.cakeFlavor}
                        </span>
                      </div>
                      
                      {/* Rating */}
                      <div className="flex gap-0.5 text-amber-500">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star 
                            key={s} 
                            className={`w-3 h-3 ${review.rating >= s ? "fill-amber-500" : "text-slate-900"}`} 
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs font-serif italic text-slate-300 leading-relaxed pl-1">
                      &ldquo;{review.comment}&rdquo;
                    </p>

                    <div className="flex justify-between items-center pt-1 text-[9px] text-slate-600 font-mono">
                      <span>{new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      <button className="flex items-center gap-1 hover:text-amber-500 transition">
                        <ThumbsUp className="w-2.5 h-2.5" />
                        Helpful
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Submission Form Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-6 sm:p-8 rounded-2xl space-y-6">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                Submit Your Cake Review
              </h3>

              {formSuccess ? (
                <div className="bg-emerald-950/40 border border-emerald-900/60 text-emerald-300 text-xs p-4 rounded-xl text-center font-semibold">
                  Thank you! Your verified review was recorded successfully and is now active in our database.
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  {formError && (
                    <div className="bg-rose-950/40 border border-rose-900/60 text-rose-300 text-xs p-3.5 rounded-xl text-center">
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Name */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Your Nickname</label>
                      <input 
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Liam S."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 focus:border-amber-500 focus:outline-none transition"
                      />
                    </div>

                    {/* Cake Ordered */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Cake Recipe Evaluated</label>
                      <select 
                        value={formFlavor}
                        onChange={(e) => setFormFlavor(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:border-amber-500 focus:outline-none transition"
                      >
                        {CAKE_FLAVORS.map(f => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Rating selection & comment */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                    
                    {/* Stars selectors */}
                    <div className="space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Rating Score</label>
                      <div className="flex gap-1.5 py-1 text-slate-600">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setFormRating(s)}
                            className="focus:outline-none cursor-pointer transition transform hover:scale-110"
                          >
                            <Star 
                              className={`w-6 h-6 ${formRating >= s ? "fill-amber-400 text-amber-400" : "text-slate-800 hover:text-slate-600"}`} 
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Submit Comment */}
                    <div className="sm:col-span-2 space-y-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Your Cake Review Commentary</label>
                      <input 
                        type="text"
                        required
                        value={formComment}
                        onChange={(e) => setFormComment(e.target.value)}
                        placeholder="e.g. Perfectly spongy and the salted caramel had just the right hint of crunch!"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 focus:border-amber-500 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-extrabold py-3.5 px-4 rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Submitting to Bakery Ledger...
                      </>
                    ) : (
                      "Submit Verified Review"
                    )}
                  </button>
                </form>
              )}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
