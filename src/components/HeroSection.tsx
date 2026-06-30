import { Sparkles, ArrowRight, ShieldCheck, Truck, Heart } from "lucide-react";

interface HeroSectionProps {
  onOrderNow: () => void;
  onExploreGallery: () => void;
}

export default function HeroSection({ onOrderNow, onExploreGallery }: HeroSectionProps) {
  return (
    <div className="relative overflow-hidden bg-slate-950 text-slate-100 min-h-[85vh] flex items-center">
      {/* Dark gradient overlay on background image */}
      <div className="absolute inset-0 z-0 opacity-40">
        <img 
          src="/src/assets/images/cake_shop_hero_1782828013549.jpg" 
          alt="Premium Luxury Cake" 
          className="w-full h-full object-cover object-center scale-105 filter saturate-[0.85] brightness-[0.45]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/50 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-3xl space-y-8">
          {/* Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4.5 h-4.5 animate-pulse" />
            <span>Nairobi's Premier Haute Bakery</span>
          </div>

          {/* Headline */}
          <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1] text-slate-100">
            The Art of <br />
            <span className="font-serif italic font-semibold text-amber-500 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 bg-clip-text text-transparent drop-shadow-md">
              Fine Baking.
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Indulge in a premium catalog crafted for discerning palates. From our intense, signature Chocolate Midnight Fudge to bespoke 3-tiered centerpieces, we model your imaginations into luscious confectionery realities. 
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <button
              onClick={onOrderNow}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm tracking-wide py-4 px-8 rounded-xl shadow-lg shadow-amber-950/30 transition duration-200 flex items-center justify-center gap-2 group cursor-pointer"
            >
              Configure Custom Cake
              <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onExploreGallery}
              className="bg-slate-900 hover:bg-slate-800 text-slate-200 font-bold text-sm py-4 px-8 rounded-xl border border-slate-800 hover:border-slate-700 transition duration-200 flex items-center justify-center cursor-pointer"
            >
              Explore Cake Gallery
            </button>
          </div>

          {/* Quality Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-slate-900/60 max-w-2xl">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide">Pesapal Secure Gateway</h3>
                <p className="text-xs text-slate-400 mt-1">Instant, certified transactions with M-PESA & Cards.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide">Secured Delivery</h3>
                <p className="text-xs text-slate-400 mt-1">Direct temperature-controlled delivery or pay on arrival.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500 shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wide">100% Handcrafted</h3>
                <p className="text-xs text-slate-400 mt-1">Premium extracts, fresh berries, cocoa & organic butter.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
