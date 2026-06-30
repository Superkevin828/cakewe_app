import { useState } from "react";
import { CakeGalleryItem } from "../types";
import { Check, Sparkles, Info, Loader2 } from "lucide-react";

interface GallerySectionProps {
  onCustomizeCake: (flavor: string, basePrice: number) => void;
  cakes: CakeGalleryItem[];
  loading: boolean;
}

export default function GallerySection({ onCustomizeCake, cakes, loading }: GallerySectionProps) {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const categories = [
    { id: "all", label: "All Designs" },
    { id: "signature", label: "Signature" },
    { id: "classic", label: "Classic Favorites" },
    { id: "seasonal", label: "Seasonal Fruity" },
    { id: "celebration", label: "Celebration Tiers" },
  ];

  const filteredItems = activeFilter === "all" 
    ? cakes 
    : cakes.filter(item => item.tag === activeFilter);

  return (
    <section id="gallery" className="bg-slate-950 py-20 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Velvet Vault</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif text-slate-100">
            Confectionery Masterpieces
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Feast your eyes on our designer portfolio. Each item is a custom-coded flavor masterpiece sculpted for maximum sensory impact. Select a concept below to start customizing.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center items-center gap-2 mb-12">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveFilter(category.id)}
              className={`px-5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer border ${
                activeFilter === category.id
                  ? "bg-amber-500 text-slate-950 border-amber-500 font-bold shadow-lg shadow-amber-950/30"
                  : "bg-slate-900/60 text-slate-400 border-slate-800/80 hover:text-slate-100 hover:bg-slate-900"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* Loading / Empty / Gallery Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            <span className="text-sm text-slate-400 font-mono">Loading dynamic masterpieces...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-slate-800 rounded-2xl">
            <p className="text-sm text-slate-500 font-mono">No cake designs found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group relative bg-slate-900/50 border border-slate-800/60 hover:border-amber-500/30 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col hover:shadow-xl hover:shadow-amber-950/10"
              >
                {/* Image Container with Hover Zoom */}
                <div className="relative aspect-square overflow-hidden bg-slate-950">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Premium category tag on image */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-slate-950/80 backdrop-blur-md text-amber-500 border border-amber-500/30 text-[10px] font-bold uppercase tracking-wider rounded-md">
                      {item.tag}
                    </span>
                  </div>

                  <div className="absolute bottom-4 right-4">
                    <span className="px-3 py-1 bg-amber-500 text-slate-950 text-xs font-black rounded-lg shadow-md">
                      From KES {item.pricePerKg.toLocaleString()}/Kg
                    </span>
                  </div>
                </div>

                {/* Information Section */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest font-mono">
                        {item.flavor}
                      </span>
                    </div>
                    <h3 className="text-lg font-serif italic text-slate-100 group-hover:text-amber-500 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>

                  {/* Customize CTA */}
                  <button
                    onClick={() => onCustomizeCake(item.flavor, item.pricePerKg)}
                    className="w-full bg-slate-950 hover:bg-amber-500 text-amber-500 hover:text-slate-950 font-bold text-xs py-3 rounded-xl border border-amber-500/20 hover:border-amber-500 transition-all duration-200 flex items-center justify-center gap-2 group/btn cursor-pointer"
                  >
                    Configure & Book Concept
                    <Check className="w-3.5 h-3.5 opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Informative footer */}
        <div className="mt-12 bg-slate-900/30 border border-slate-900 p-4 rounded-xl max-w-2xl mx-auto flex gap-3 text-xs text-slate-400">
          <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <span>
            <strong>Bespoke Notice:</strong> If you have a specific artistic blueprint not captured above (e.g., custom character toppers, floral cascades, or specific theme tiers), specify your vision in the <strong>Customizer message box</strong>. We will design exactly to your instructions.
          </span>
        </div>

      </div>
    </section>
  );
}
