import { useState, FormEvent } from "react";
import { Order } from "../types";
import { Search, Loader2, Calendar, ShoppingBag, Truck, MapPin, CheckCircle, Clock } from "lucide-react";

export default function OrderTracker() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setErrorMsg("");
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/${orderId.trim()}`);
      const data = await res.json();
      if (data.success) {
        setOrder(data.order);
      } else {
        setErrorMsg(data.message || "Order not found. Please verify your receipt ID.");
      }
    } catch (e: any) {
      console.error(e);
      setErrorMsg("Error communicating with bakery dispatch. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  // Status mapping
  const getStepProgress = (status: string, paymentStatus: string) => {
    // 0: Order Placed, 1: Payment Settled, 2: Baking, 3: Quality Check, 4: En Route, 5: Delivered
    let currentStep = 1; // standard initial step
    
    if (paymentStatus === "completed") {
      currentStep = 2;
    }
    
    // Simulate baking process based on order age, or fixed sequence
    if (status === "completed") {
      currentStep = 5;
    }
    
    return currentStep;
  };

  const currentStep = order ? getStepProgress("pending", order.paymentStatus) : 1;

  const steps = [
    { label: "Order Received", desc: "Successfully logged in baking schedule" },
    { label: "Payment Clearance", desc: "Settled via Pesapal or To Settle on Delivery" },
    { label: "Oven Baking", desc: "Fresh sponge cooling and layering" },
    { label: "Artisan Styling", desc: "Frosting, details, and engraving" },
    { label: "Out for Delivery", desc: "En route under climate-controlled conditions" },
    { label: "Served Fresh", desc: "Hand-delivered with a smile!" }
  ];

  return (
    <section id="tracker" className="bg-slate-900/40 py-20 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold uppercase tracking-wider">
            <Search className="w-3.5 h-3.5" />
            <span>Order Dispatch & Tracking</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif text-slate-100">
            Track Your Confection Delivery
          </h2>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Enter your unique receipt Reference ID (received upon order submission or Pesapal confirmation) to check real-time progress on your bespoke cake.
          </p>
        </div>

        {/* Tracking form card */}
        <div className="max-w-3xl mx-auto space-y-8">
          <form onSubmit={handleTrack} className="bg-slate-900/60 p-4 border border-slate-800 rounded-2xl flex flex-col sm:flex-row gap-3">
            <input 
              type="text"
              required
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter your Receipt / Order ID (e.g. jS9HkdmsL902)"
              className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500 transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-500 hover:bg-amber-400 disabled:bg-slate-850 text-slate-950 font-extrabold text-sm px-6 py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 stroke-[2.5]" />}
              Track Order Status
            </button>
          </form>

          {errorMsg && (
            <div className="bg-rose-950/40 border border-rose-900/60 text-rose-300 text-xs p-4 rounded-xl text-center">
              {errorMsg}
            </div>
          )}

          {/* Detailed Tracking Output */}
          {order && (
            <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-8">
              
              {/* Order Metadata summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 pb-6 border-b border-slate-850 text-xs">
                <div>
                  <span className="text-slate-500 block uppercase font-bold tracking-wider mb-1">Cake Style</span>
                  <span className="font-bold text-slate-200">{order.cakeSize} {order.cakeFlavor}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold tracking-wider mb-1">Delivery Destination</span>
                  <span className="font-bold text-slate-200">{order.deliveryAddress}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold tracking-wider mb-1">Due Delivery Date</span>
                  <span className="font-bold text-amber-500">{new Date(order.deliveryDate).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase font-bold tracking-wider mb-1">Billing Amount & Method</span>
                  <span className="font-bold text-slate-200">
                    KES {order.amount.toLocaleString()} ({order.paymentMethod === "pesapal" ? "Online Paid" : "On Delivery"})
                  </span>
                </div>
              </div>

              {/* Progress Steps visualizer */}
              <div className="space-y-6 pt-2">
                <h3 className="text-sm font-bold text-slate-300 tracking-wider uppercase">Live Dispatch Progress</h3>
                
                <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-850">
                  {steps.map((step, idx) => {
                    const stepNum = idx + 1;
                    const isDone = currentStep >= stepNum;
                    const isCurrent = currentStep === stepNum;

                    return (
                      <div key={idx} className="flex gap-4 items-start relative z-10">
                        {/* Dot */}
                        <div className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center border text-[10px] font-bold ${
                          isDone 
                            ? "bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-950/40" 
                            : "bg-slate-950 text-slate-600 border-slate-850"
                        }`}>
                          {isDone ? "✓" : stepNum}
                        </div>

                        {/* Text */}
                        <div>
                          <h4 className={`text-sm font-bold flex items-center gap-2 ${isDone ? "text-slate-200" : "text-slate-500"}`}>
                            {step.label}
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 text-[9px] bg-amber-500/10 text-amber-400 font-extrabold px-1.5 py-0.5 rounded font-sans animate-pulse">
                                <Clock className="w-3 h-3 shrink-0" />
                                Active Phase
                              </span>
                            )}
                          </h4>
                          <p className={`text-xs mt-0.5 ${isDone ? "text-slate-400" : "text-slate-600"}`}>
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Secure order footer */}
              {order.paymentStatus === "pending" && order.paymentMethod === "pesapal" && (
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-4 rounded-xl text-xs flex gap-3">
                  <CheckCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold">Pending Payment Authorization</h5>
                    <p className="mt-1 leading-relaxed">If you initiated your payment session through the Pesapal portal and did not complete checkout, please check your mail or WhatsApp invoice link to complete payment before baking schedules start.</p>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </section>
  );
}
