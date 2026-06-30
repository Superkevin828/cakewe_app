import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import GallerySection from "./components/GallerySection";
import OrderCustomizer from "./components/OrderCustomizer";
import ReviewsSection from "./components/ReviewsSection";
import OrderTracker from "./components/OrderTracker";
import AdminPanel from "./components/AdminPanel";
import { GALLERY_ITEMS } from "./data";
import { CakeGalleryItem } from "./types";
import { CheckCircle, AlertCircle, X, Sparkles, Cake, ChevronRight, ShieldCheck, Heart } from "lucide-react";

export default function App() {
  const [activeSection, setActiveSection] = useState("hero");

  // Dynamic Cakes State
  const [cakes, setCakes] = useState<CakeGalleryItem[]>([]);
  const [cakesLoading, setCakesLoading] = useState(true);

  // Admin states
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const fetchCakes = () => {
    fetch("/api/cakes")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCakes(data.cakes);
        } else {
          setCakes(GALLERY_ITEMS);
        }
        setCakesLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setCakes(GALLERY_ITEMS);
        setCakesLoading(false);
      });
  };

  useEffect(() => {
    fetchCakes();
  }, []);

  // Sync admin state
  useEffect(() => {
    const checkAdmin = () => {
      const savedPassword = localStorage.getItem("velvet_admin_password");
      setIsAdminLoggedIn(savedPassword === "velvet-admin-2026");
    };
    checkAdmin();
    // Also listen for potential changes (e.g., custom event or storage event if needed)
    window.addEventListener("storage", checkAdmin);
    return () => window.removeEventListener("storage", checkAdmin);
  }, [showAdminPanel]);
  
  // Customizer selections synced from gallery clicks
  const [gallerySelectedFlavor, setGallerySelectedFlavor] = useState("");
  const [gallerySelectedBasePrice, setGallerySelectedBasePrice] = useState(0);

  // Success Notification Modals
  const [showPesapalModal, setShowPesapalModal] = useState(false);
  const [pesapalDetails, setPesapalDetails] = useState<{
    orderId: string;
    paymentStatus: string;
    reference: string;
  } | null>(null);

  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryOrderId, setDeliveryOrderId] = useState("");

  // Track active section during scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["hero", "gallery", "customizer", "reviews", "tracker"];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Listen for Pesapal callback parameters on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const completed = params.get("order_completed");
    
    if (completed === "true") {
      const orderId = params.get("order_id") || "";
      const paymentStatus = params.get("payment_status") || "";
      const reference = params.get("reference") || "";

      setPesapalDetails({ orderId, paymentStatus, reference });
      setShowPesapalModal(true);

      // Clean up URL parameters so reloading doesn't prompt modal again
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleScrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setActiveSection(sectionId);
    }
  };

  const handleCustomizeGalleryCake = (flavor: string, basePrice: number) => {
    setGallerySelectedFlavor(flavor);
    setGallerySelectedBasePrice(basePrice);
    handleScrollToSection("customizer");
  };

  const handleCashOnDeliverySuccess = (orderId: string) => {
    setDeliveryOrderId(orderId);
    setShowDeliveryModal(true);
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen selection:bg-amber-500 selection:text-slate-950 font-sans antialiased">
      
      {/* Sticky Premium Navbar */}
      <Navbar 
        onScrollTo={handleScrollToSection} 
        activeSection={activeSection} 
        onOpenAdmin={() => setShowAdminPanel(true)} 
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* Main Sections */}
      <div id="hero">
        <HeroSection 
          onOrderNow={() => handleScrollToSection("customizer")} 
          onExploreGallery={() => handleScrollToSection("gallery")} 
        />
      </div>

      <div id="gallery">
        <GallerySection 
          onCustomizeCake={handleCustomizeGalleryCake} 
          cakes={cakes} 
          loading={cakesLoading}
        />
      </div>

      <div id="customizer">
        <OrderCustomizer 
          selectedFlavor={gallerySelectedFlavor}
          selectedBasePrice={gallerySelectedBasePrice}
          onOrderSuccess={(orderId) => handleCashOnDeliverySuccess(orderId)}
        />
      </div>

      <div id="reviews">
        <ReviewsSection />
      </div>

      <div id="tracker">
        <OrderTracker />
      </div>

      {/* Footer Branding section */}
      <footer className="bg-slate-950 border-t border-slate-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Logo and mission */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500 rounded-lg">
                  <Cake className="w-5 h-5 text-slate-950 stroke-[2.5]" />
                </div>
                <span className="font-serif text-xl font-semibold italic text-slate-100">Velvet & Crumb</span>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Nairobi's couture cake makers, modeling darkness and elegance into exquisite recipes for high-end celebrations. Handcrafted with premium organic extractions and customized with absolute design accuracy.
              </p>
              <div className="flex gap-4 text-xs font-mono text-amber-500">
                <span>📍 Nairobi, Kenya</span>
                <span>📞 (+254) 711 000 000</span>
              </div>
            </div>

            {/* Links */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">Quick Operations</h4>
              <ul className="space-y-2.5 text-xs text-slate-400">
                <li><button onClick={() => handleScrollToSection("gallery")} className="hover:text-amber-400 cursor-pointer">Cake Gallery</button></li>
                <li><button onClick={() => handleScrollToSection("customizer")} className="hover:text-amber-400 cursor-pointer">Customizer Workstation</button></li>
                <li><button onClick={() => handleScrollToSection("reviews")} className="hover:text-amber-400 cursor-pointer">Client Testimonials</button></li>
                <li><button onClick={() => handleScrollToSection("tracker")} className="hover:text-amber-400 cursor-pointer">Live Order Tracking</button></li>
              </ul>
            </div>

            {/* Certifications */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">Security & Integrity</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Pesapal Secure Sandbox</span>
                </li>
                <li className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>ISO 22000 Food Safety Certified</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>100% Satisfaction Assured</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-900/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-slate-500 font-mono">
            <span>&copy; {new Date().getFullYear()} Velvet & Crumb Confectionery. Powered by Pesapal APIs. All rights reserved.</span>
            <div className="flex gap-4">
              <a href="#" className="hover:text-slate-300">Privacy Policy</a>
              <a href="#" className="hover:text-slate-300">Terms of Confection</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ================= MODALS ================= */}

      {/* 1. Pesapal Payment Completed Modal */}
      {showPesapalModal && pesapalDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-6">
            <button 
              onClick={() => setShowPesapalModal(false)}
              className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-3">
              {pesapalDetails.paymentStatus === "completed" ? (
                <>
                  <div className="mx-auto w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <h3 className="text-lg font-black text-slate-100">Pesapal Payment Certified</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Thank you! Your transaction has been approved by the Pesapal sandbox gateway. Your cake order is now officially locked into our baking queue.
                  </p>
                </>
              ) : (
                <>
                  <div className="mx-auto w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <h3 className="text-lg font-black text-slate-100">Pesapal Session Settle on Delivery</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    The online transaction was canceled or declined. No worries! We have logged your cake booking with payment status adjusted to <strong>Settle on Delivery</strong>. You can pay via cash or M-pesa when your cake arrives.
                  </p>
                </>
              )}
            </div>

            {/* Receipt Summary block */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Reference ID:</span>
                <span className="font-mono font-bold text-slate-300">{pesapalDetails.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pesapal Transaction ID:</span>
                <span className="font-mono font-bold text-slate-300">{pesapalDetails.reference || "COD-PENDING"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Verification Status:</span>
                <span className={`font-bold ${pesapalDetails.paymentStatus === "completed" ? "text-emerald-400" : "text-amber-400"}`}>
                  {pesapalDetails.paymentStatus === "completed" ? "APPROVED / PAID" : "PENDING DELIVERY SETTLE"}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowPesapalModal(false);
                handleScrollToSection("tracker");
                // Pre-populate search bar
                const trackerInput = document.querySelector("#tracker input") as HTMLInputElement;
                if (trackerInput) {
                  trackerInput.value = pesapalDetails.orderId;
                }
              }}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-3 rounded-xl transition text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              Track Live Baking Status
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Cash on Delivery Completed Modal */}
      {showDeliveryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-6">
            <button 
              onClick={() => setShowDeliveryModal(false)}
              className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-100 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-3">
              <div className="mx-auto w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center">
                <Cake className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="text-lg font-black text-slate-100">Order Locked In</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Congratulations! Your custom cake design has been submitted successfully. Settle your payment directly with our courier agent when they deliver your cake.
              </p>
            </div>

            {/* Receipt Summary block */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Reference ID:</span>
                <span className="font-mono font-bold text-amber-400">{deliveryOrderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Method of Settle:</span>
                <span className="font-bold text-slate-300">Cash / Mobile on Delivery</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowDeliveryModal(false);
                handleScrollToSection("tracker");
                const trackerInput = document.querySelector("#tracker input") as HTMLInputElement;
                if (trackerInput) {
                  trackerInput.value = deliveryOrderId;
                }
              }}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-3 rounded-xl transition text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              Track Live Baking Status
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}

      {/* 3. Secure Admin Command Center Overlay */}
      {showAdminPanel && (
        <AdminPanel 
          onClose={() => setShowAdminPanel(false)} 
          onCakesChanged={fetchCakes}
          cakes={cakes}
        />
      )}

    </div>
  );
}
