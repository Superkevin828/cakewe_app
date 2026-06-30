import { useState, useEffect, FormEvent } from "react";
import { 
  CAKE_FLAVORS, 
  CAKE_SIZES, 
  FILLINGS, 
  FROSTINGS 
} from "../types";
import { Sparkles, ShoppingBag, CreditCard, Truck, Calendar, Info, Loader2 } from "lucide-react";

interface OrderCustomizerProps {
  selectedFlavor: string;
  selectedBasePrice: number;
  onOrderSuccess: (orderId: string, paymentMethod: string) => void;
}

export default function OrderCustomizer({ 
  selectedFlavor, 
  selectedBasePrice, 
  onOrderSuccess 
}: OrderCustomizerProps) {
  
  // Form State
  const [flavor, setFlavor] = useState(CAKE_FLAVORS[0]);
  const [sizeObj, setSizeObj] = useState(CAKE_SIZES[0]);
  const [filling, setFilling] = useState(FILLINGS[0]);
  const [frosting, setFrosting] = useState(FROSTINGS[0]);
  const [customMessage, setCustomMessage] = useState("");
  
  // Customer Details State
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"delivery" | "pesapal">("pesapal");

  // Flow State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Sync with selections from Gallery
  useEffect(() => {
    if (selectedFlavor && CAKE_FLAVORS.includes(selectedFlavor)) {
      setFlavor(selectedFlavor);
    }
  }, [selectedFlavor]);

  // Pricing Model
  const baseRate = selectedBasePrice > 0 ? selectedBasePrice : 2800;
  const calculatedTotal = Math.round(baseRate * sizeObj.priceMultiplier);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // Simple validations
    if (!customerName.trim()) return setErrorMsg("Customer name is required");
    if (!customerEmail.trim() || !customerEmail.includes("@")) return setErrorMsg("Please provide a valid email address");
    if (!customerPhone.trim()) return setErrorMsg("Customer phone number is required");
    if (!deliveryAddress.trim()) return setErrorMsg("Please provide a valid delivery address");
    if (!deliveryDate) return setErrorMsg("Please select a delivery date");

    const today = new Date();
    const delivery = new Date(deliveryDate);
    if (delivery < today) {
      return setErrorMsg("Delivery date must be in the future");
    }

    setLoading(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          deliveryDate,
          cakeFlavor: flavor,
          cakeSize: sizeObj.size,
          customMessage,
          fillings: filling,
          frosting,
          paymentMethod,
          amount: calculatedTotal
        })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Failed to process order");
      }

      // If user paid with Pesapal, redirect them to the checkout session URL
      if (paymentMethod === "pesapal" && data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        // If cash on delivery, notify parent component of success
        onOrderSuccess(data.orderId, "delivery");
      }

    } catch (error: any) {
      console.error("Order error:", error);
      setErrorMsg(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="customizer" className="bg-slate-900/40 py-20 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold uppercase tracking-wider">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Interactive Customizer</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif text-slate-100">
            Model Your Perfect Cake
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Select your flavor core, size dimensions, frosting coats, and fillings. Fill in your delivery details to check out securely via <strong>Pesapal Gateway</strong> or opt for <strong>Pay on Delivery</strong>.
          </p>
        </div>

        {/* Customizer Workstation Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-8 bg-slate-900/60 border border-slate-800/80 p-6 sm:p-8 rounded-2xl">
            
            {/* Step 1: Cake Config */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800/80">
                <span className="w-6 h-6 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center text-xs font-bold">1</span>
                <h3 className="text-lg font-bold text-slate-100">Recipe Foundations</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Flavor Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Cake Flavor Base</label>
                  <select 
                    value={flavor}
                    onChange={(e) => setFlavor(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:border-amber-500 focus:outline-none transition"
                  >
                    {CAKE_FLAVORS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                {/* Size Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Dimensions & Servings</label>
                  <select 
                    value={sizeObj.size}
                    onChange={(e) => {
                      const selected = CAKE_SIZES.find(s => s.size === e.target.value);
                      if (selected) setSizeObj(selected);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:border-amber-500 focus:outline-none transition"
                  >
                    {CAKE_SIZES.map((s) => (
                      <option key={s.size} value={s.size}>{s.size} &ndash; ({s.servings})</option>
                    ))}
                  </select>
                </div>

                {/* Filling Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Gourmet Core Filling</label>
                  <select 
                    value={filling}
                    onChange={(e) => setFilling(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:border-amber-500 focus:outline-none transition"
                  >
                    {FILLINGS.map((fill) => (
                      <option key={fill} value={fill}>{fill}</option>
                    ))}
                  </select>
                </div>

                {/* Frosting Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Artistic Frosting Style</label>
                  <select 
                    value={frosting}
                    onChange={(e) => setFrosting(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:border-amber-500 focus:outline-none transition"
                  >
                    {FROSTINGS.map((frost) => (
                      <option key={frost} value={frost}>{frost}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Message on Cake */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Message on Cake (Optional)</label>
                  <span className="text-[10px] text-slate-500 font-mono">{customMessage.length}/60 chars</span>
                </div>
                <input 
                  type="text" 
                  maxLength={60}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="e.g. Happy 30th Birthday Robert! / Forever Yours"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 focus:border-amber-500 focus:outline-none transition"
                />
              </div>
            </div>

            {/* Step 2: Delivery & Logistics */}
            <div className="space-y-6 pt-2">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800/80">
                <span className="w-6 h-6 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center text-xs font-bold">2</span>
                <h3 className="text-lg font-bold text-slate-100">Delivery & Customer Coordinates</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Your Full Name</label>
                  <input 
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 focus:border-amber-500 focus:outline-none transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Email Address</label>
                  <input 
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 focus:border-amber-500 focus:outline-none transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Phone Number (M-PESA)</label>
                  <input 
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +254 700 000 000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 focus:border-amber-500 focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Physical Delivery Address</label>
                  <input 
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Apartment, Street Name, Estate, Nairobi"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm placeholder-slate-600 focus:border-amber-500 focus:outline-none transition"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Delivery Date</label>
                  <div className="relative">
                    <input 
                      type="date"
                      required
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 text-sm focus:border-amber-500 focus:outline-none transition"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Secure Payment Setup */}
            <div className="space-y-6 pt-2">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-800/80">
                <span className="w-6 h-6 rounded-full bg-amber-500/15 text-amber-500 flex items-center justify-center text-xs font-bold">3</span>
                <h3 className="text-lg font-bold text-slate-100">Secure Payment Protocol</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Pesapal Online */}
                <div 
                  onClick={() => setPaymentMethod("pesapal")}
                  className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-4 ${
                    paymentMethod === "pesapal"
                      ? "bg-amber-500/5 border-amber-500 text-slate-100"
                      : "bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className={`p-2 rounded-lg shrink-0 ${paymentMethod === "pesapal" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400"}`}>
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                      Pay Online (Pesapal Gateway)
                      <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded uppercase">Popular</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">Instant confirmation. Secure checkout supporting M-PESA, Visa & Mastercard.</p>
                  </div>
                </div>

                {/* Cash on Delivery */}
                <div 
                  onClick={() => setPaymentMethod("delivery")}
                  className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-4 ${
                    paymentMethod === "delivery"
                      ? "bg-amber-500/5 border-amber-500 text-slate-100"
                      : "bg-slate-950/50 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className={`p-2 rounded-lg shrink-0 ${paymentMethod === "delivery" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400"}`}>
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100">Pay on Delivery</h4>
                    <p className="text-xs text-slate-400 mt-1">Settle your payment directly with cash or mobile money upon successful cake delivery.</p>
                  </div>
                </div>
              </div>
            </div>

          </form>

          {/* Right Column: Bill Breakdown / Live Preview Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            
            <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Sparkles className="w-24 h-24 text-amber-500" />
              </div>

              <h3 className="text-md font-serif text-slate-200 tracking-wide uppercase border-b border-slate-800/80 pb-4 italic">
                Booking Invoice
              </h3>

              <div className="mt-6 space-y-4 text-xs">
                
                <div className="flex justify-between">
                  <span className="text-slate-400">Cake Recipe:</span>
                  <span className="font-semibold text-slate-200 text-right">{flavor}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Dimensions:</span>
                  <span className="font-semibold text-slate-200 text-right">{sizeObj.size}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Frosting Shell:</span>
                  <span className="font-semibold text-slate-200 text-right">{frosting}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Core Filling:</span>
                  <span className="font-semibold text-slate-200 text-right">{filling}</span>
                </div>

                {customMessage.trim() && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Engraved Message:</span>
                    <span className="font-semibold text-amber-500 italic text-right max-w-[180px] truncate">&ldquo;{customMessage}&rdquo;</span>
                  </div>
                )}

                <div className="h-px bg-slate-800/60 my-4" />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-300">Rate Index:</span>
                  <span className="text-xs font-semibold text-slate-400">KES {baseRate.toLocaleString()} / Kg</span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-sm font-bold text-slate-300">Estimated Total:</span>
                  <span className="text-xl font-black text-amber-400">KES {calculatedTotal.toLocaleString()}</span>
                </div>

                <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl flex gap-2 mt-4 text-[11px] text-slate-400">
                  <Calendar className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    Ready for delivery on: <strong className="text-slate-200">{deliveryDate ? new Date(deliveryDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : "Select date"}</strong>
                  </span>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="mt-8">
                {errorMsg && (
                  <div className="bg-rose-950/40 border border-rose-900/60 text-rose-300 text-xs p-3.5 rounded-xl mb-4 text-center">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSubmit}
                  className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed text-slate-950 font-extrabold py-4 px-4 rounded-xl transition duration-200 shadow-lg shadow-amber-950/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Dispatching Order...
                    </>
                  ) : paymentMethod === "pesapal" ? (
                    <>
                      <CreditCard className="w-4 h-4 stroke-[2.5]" />
                      Pay Online with Pesapal
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      Place Order & Pay on Delivery
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* Support Note */}
            <div className="bg-slate-900/40 border border-slate-900 p-4 rounded-2xl space-y-2 text-xs text-slate-400">
              <h4 className="font-bold text-slate-300">Need immediate culinary assistance?</h4>
              <p className="leading-relaxed">Our designers are standing by for live updates. Call or WhatsApp (+254) 711 000 000 for any emergency adjustments or urgent bookings.</p>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
