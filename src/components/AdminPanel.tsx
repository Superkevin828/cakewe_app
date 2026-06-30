import React, { useState, useEffect } from "react";
import { 
  Lock, Key, LogOut, X, Trash2, Edit3, Plus, Search, 
  ShoppingBag, MessageSquare, Cake, Users, Save, Check, 
  Clock, AlertCircle, RefreshCw, Sparkles, Filter, ExternalLink
} from "lucide-react";
import { CakeGalleryItem, Order, Review } from "../types";
import { CAKE_FLAVORS } from "../types";

interface AdminPanelProps {
  onClose: () => void;
  onCakesChanged: () => void;
  cakes: CakeGalleryItem[];
}

interface AdminUser {
  name: string;
  email: string;
  phone: string;
  role: string;
  ordersCount: number;
  reviewsCount: number;
  lastActivity: string;
}

export default function AdminPanel({ onClose, onCakesChanged, cakes }: AdminPanelProps) {
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"orders" | "cakes" | "users" | "reviews">("orders");

  // Data states
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Edit / Add cake state
  const [editingCake, setEditingCake] = useState<CakeGalleryItem | null>(null);
  const [isAddingCake, setIsAddingCake] = useState(false);
  const [cakeForm, setCakeForm] = useState({
    name: "",
    flavor: CAKE_FLAVORS[0],
    description: "",
    pricePerKg: 3000,
    image: "",
    tag: "signature" as any
  });

  // Edit order status state
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);

  // Get saved credentials
  useEffect(() => {
    const savedPassword = localStorage.getItem("velvet_admin_password");
    if (savedPassword === "velvet-admin-2026") {
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch admin data on auth
  useEffect(() => {
    if (isAuthenticated) {
      fetchAdminData();
    }
  }, [isAuthenticated]);

  const fetchAdminData = async () => {
    setLoading(true);
    const pass = localStorage.getItem("velvet_admin_password") || "velvet-admin-2026";
    const headers = { "x-admin-password": pass, "Content-Type": "application/json" };

    try {
      // Parallel fetches
      const [ordersRes, usersRes, reviewsRes] = await Promise.all([
        fetch("/api/orders", { headers }),
        fetch("/api/users", { headers }),
        fetch("/api/reviews")
      ]);

      const ordersData = await ordersRes.json();
      const usersData = await usersRes.json();
      const reviewsData = await reviewsRes.json();

      if (ordersData.success) setOrders(ordersData.orders);
      if (usersData.success) setUsers(usersData.users);
      if (reviewsData.success) setReviews(reviewsData.reviews);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });

      const data = await res.json();
      if (data.success) {
        localStorage.setItem("velvet_admin_password", password);
        setIsAuthenticated(true);
      } else {
        setError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setError("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("velvet_admin_password");
    setIsAuthenticated(false);
    setPassword("");
  };

  // Order actions
  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    const pass = localStorage.getItem("velvet_admin_password") || "";
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "x-admin-password": pass 
        },
        body: JSON.stringify({ paymentStatus: status })
      });
      const data = await res.json();
      if (data.success) {
        setOrders(orders.map(o => o.id === orderId ? { ...o, paymentStatus: status as any } : o));
        setEditingOrder(null);
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to cancel and delete this order? This cannot be undone.")) return;
    const pass = localStorage.getItem("velvet_admin_password") || "";
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
        headers: { "x-admin-password": pass }
      });
      const data = await res.json();
      if (data.success) {
        setOrders(orders.filter(o => o.id !== orderId));
      }
    } catch (err) {
      alert("Failed to delete order");
    }
  };

  // Review actions
  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm("Are you sure you want to delete this customer review?")) return;
    const pass = localStorage.getItem("velvet_admin_password") || "";
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
        headers: { "x-admin-password": pass }
      });
      const data = await res.json();
      if (data.success) {
        setReviews(reviews.filter(r => r.id !== reviewId));
      }
    } catch (err) {
      alert("Failed to delete review");
    }
  };

  // Cake actions
  const handleSaveCake = async (e: React.FormEvent) => {
    e.preventDefault();
    const pass = localStorage.getItem("velvet_admin_password") || "";
    
    try {
      if (editingCake) {
        // Update
        const res = await fetch(`/api/cakes/${editingCake.id}`, {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            "x-admin-password": pass 
          },
          body: JSON.stringify(cakeForm)
        });
        const data = await res.json();
        if (data.success) {
          onCakesChanged();
          setEditingCake(null);
          setIsAddingCake(false);
          fetchAdminData();
        }
      } else {
        // Create
        const res = await fetch("/api/cakes", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "x-admin-password": pass 
          },
          body: JSON.stringify(cakeForm)
        });
        const data = await res.json();
        if (data.success) {
          onCakesChanged();
          setIsAddingCake(false);
          fetchAdminData();
        }
      }
    } catch (err) {
      alert("Error saving cake");
    }
  };

  const handleDeleteCake = async (cakeId: string) => {
    if (!confirm("Are you sure you want to remove this cake design from the catalog?")) return;
    const pass = localStorage.getItem("velvet_admin_password") || "";
    try {
      const res = await fetch(`/api/cakes/${cakeId}`, {
        method: "DELETE",
        headers: { "x-admin-password": pass }
      });
      const data = await res.json();
      if (data.success) {
        onCakesChanged();
        fetchAdminData();
      }
    } catch (err) {
      alert("Failed to delete cake");
    }
  };

  const startEditCake = (cake: CakeGalleryItem) => {
    setEditingCake(cake);
    setCakeForm({
      name: cake.name,
      flavor: cake.flavor,
      description: cake.description,
      pricePerKg: cake.pricePerKg,
      image: cake.image,
      tag: cake.tag
    });
    setIsAddingCake(true);
  };

  const startAddCake = () => {
    setEditingCake(null);
    setCakeForm({
      name: "",
      flavor: CAKE_FLAVORS[0],
      description: "",
      pricePerKg: 3000,
      image: "/src/assets/images/chocolate_fudge_1782828028915.jpg", // default template
      tag: "signature"
    });
    setIsAddingCake(true);
  };

  // Image template presets for easy dynamic updating
  const PRESET_IMAGES = [
    { name: "Signature Midnight Fudge", path: "/src/assets/images/chocolate_fudge_1782828028915.jpg" },
    { name: "Royal Crimson Red Velvet", path: "/src/assets/images/red_velvet_1782828043258.jpg" },
    { name: "Amber Gold Salted Caramel", path: "/src/assets/images/salted_caramel_1782828058463.jpg" },
    { name: "Obsidian & Gold Tiered", path: "/src/assets/images/wedding_luxury_1782828070384.jpg" }
  ];

  // Filters for orders
  const filteredOrders = orders.filter(o => {
    const matchesSearch = 
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerPhone.includes(searchQuery) ||
      o.id.includes(searchQuery) ||
      o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === "all") return matchesSearch;
    return matchesSearch && o.paymentStatus === statusFilter;
  });

  const filteredCakes = cakes.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.flavor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Counters
  const pendingOrdersCount = orders.filter(o => o.paymentStatus === "pending").length;
  const completedOrdersCount = orders.filter(o => o.paymentStatus === "completed").length;
  const totalRevenue = orders
    .filter(o => o.paymentStatus === "completed")
    .reduce((sum, o) => sum + (o.amount || 0), 0);

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0c0d12] border border-slate-800/80 rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col overflow-hidden shadow-2xl relative">
        
        {/* Upper Header Bar */}
        <div className="flex justify-between items-center p-6 border-b border-slate-900 bg-slate-900/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 rounded-xl">
              <Lock className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-amber-500 font-bold block leading-none mb-1">
                Velvet & Crumb Backstage
              </span>
              <h1 className="text-xl font-serif text-slate-100">Administrator Command Center</h1>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 text-slate-400 hover:text-slate-100 bg-slate-900/50 hover:bg-slate-850 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAuthenticated ? (
          /* Secure Credentials Screen */
          <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-md mx-auto w-full">
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full mb-6 animate-pulse">
              <Key className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif text-center text-slate-100 mb-2">Credentials Required</h2>
            <p className="text-xs text-slate-400 text-center mb-6 leading-relaxed">
              This terminal is strictly limited to authorized personnel. Please input the Velvet & Crumb administrator passkey.
            </p>

            <form onSubmit={handleLogin} className="w-full space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-2">Secret Passkey</label>
                <input 
                  type="password"
                  placeholder="Enter administrator password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-100 focus:outline-none focus:border-amber-500 transition font-mono"
                  required
                />
              </div>

              {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-xs flex gap-2 items-center">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold py-3 px-4 rounded-xl transition cursor-pointer text-xs uppercase tracking-widest"
              >
                {loading ? "Decrypting Node..." : "Authenticate Command"}
              </button>
            </form>
          </div>
        ) : (
          /* Active Interactive Dashboard */
          <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
            
            {/* Sidebar Controls */}
            <div className="w-full md:w-64 border-r border-slate-900 bg-slate-950/40 p-4 space-y-2 flex flex-col justify-between shrink-0">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest pl-2 mb-2 block">Command Modules</span>
                
                <button
                  onClick={() => { setActiveTab("orders"); setSearchQuery(""); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold tracking-wide flex items-center gap-3 transition cursor-pointer ${
                    activeTab === "orders"
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Orders Ledger</span>
                  {pendingOrdersCount > 0 && (
                    <span className={`ml-auto px-2 py-0.5 rounded-full text-[9px] ${activeTab === "orders" ? "bg-slate-950 text-amber-500" : "bg-amber-500/20 text-amber-500"} font-bold`}>
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => { setActiveTab("cakes"); setSearchQuery(""); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold tracking-wide flex items-center gap-3 transition cursor-pointer ${
                    activeTab === "cakes"
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                  }`}
                >
                  <Cake className="w-4 h-4" />
                  <span>Cakes Catalog</span>
                  <span className={`ml-auto px-2 py-0.5 rounded-full text-[9px] ${activeTab === "cakes" ? "bg-slate-950 text-slate-300" : "bg-slate-900 text-slate-400"} font-mono`}>
                    {cakes.length}
                  </span>
                </button>

                <button
                  onClick={() => { setActiveTab("users"); setSearchQuery(""); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold tracking-wide flex items-center gap-3 transition cursor-pointer ${
                    activeTab === "users"
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>User Profiles</span>
                  <span className={`ml-auto px-2 py-0.5 rounded-full text-[9px] ${activeTab === "users" ? "bg-slate-950 text-slate-300" : "bg-slate-900 text-slate-400"} font-mono`}>
                    {users.length}
                  </span>
                </button>

                <button
                  onClick={() => { setActiveTab("reviews"); setSearchQuery(""); }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold tracking-wide flex items-center gap-3 transition cursor-pointer ${
                    activeTab === "reviews"
                      ? "bg-amber-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Reviews Moderation</span>
                  <span className={`ml-auto px-2 py-0.5 rounded-full text-[9px] ${activeTab === "reviews" ? "bg-slate-950 text-slate-300" : "bg-slate-900 text-slate-400"} font-mono`}>
                    {reviews.length}
                  </span>
                </button>
              </div>

              {/* Ledger Summary Stats */}
              <div className="space-y-3 pt-4 border-t border-slate-900">
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900">
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Settled Income</span>
                  <span className="text-sm font-bold text-emerald-400">KES {totalRevenue.toLocaleString()}</span>
                  <div className="flex justify-between text-[9px] text-slate-400 mt-1">
                    <span>Delivered Orders:</span>
                    <span>{completedOrdersCount}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={fetchAdminData}
                    className="flex-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 rounded-xl py-2 px-3 text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                    title="Sync with cloud Firestore"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Sync</span>
                  </button>

                  <button 
                    onClick={handleLogout}
                    className="bg-slate-900 hover:bg-rose-950/20 hover:text-rose-400 border border-slate-800 hover:border-rose-900/40 text-slate-400 rounded-xl p-2 transition cursor-pointer"
                    title="Sign Out Session"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Content Stage */}
            <div className="flex-1 flex flex-col overflow-hidden bg-slate-950/10">
              
              {/* Filter / Search Command Bar */}
              <div className="p-4 border-b border-slate-900/60 flex flex-col sm:flex-row gap-3 justify-between items-center bg-[#0d0e14]">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
                  <input 
                    type="text"
                    placeholder={`Search ${activeTab}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                  {activeTab === "orders" && (
                    <div className="flex items-center gap-1 bg-slate-950 border border-slate-900 p-1 rounded-xl">
                      <button 
                        onClick={() => setStatusFilter("all")} 
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wide uppercase transition ${statusFilter === "all" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-slate-200"}`}
                      >
                        All
                      </button>
                      <button 
                        onClick={() => setStatusFilter("pending")} 
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wide uppercase transition ${statusFilter === "pending" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-slate-200"}`}
                      >
                        Pending
                      </button>
                      <button 
                        onClick={() => setStatusFilter("completed")} 
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wide uppercase transition ${statusFilter === "completed" ? "bg-amber-500 text-slate-950 font-black" : "text-slate-400 hover:text-slate-200"}`}
                      >
                        Completed
                      </button>
                    </div>
                  )}

                  {activeTab === "cakes" && (
                    <button
                      onClick={startAddCake}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2 px-4 rounded-xl text-xs transition cursor-pointer flex items-center gap-1.5 uppercase tracking-wide"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Add Brand Cake</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Table / List Container */}
              <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-4">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-64 space-y-3">
                    <RefreshCw className="w-6 h-6 text-amber-500 animate-spin" />
                    <span className="text-xs text-slate-500 font-mono">Querying cloud catalog...</span>
                  </div>
                ) : (
                  <>
                    {/* ORDERS TAB */}
                    {activeTab === "orders" && (
                      filteredOrders.length === 0 ? (
                        <div className="text-center py-12 border border-dashed border-slate-900 rounded-2xl">
                          <p className="text-xs text-slate-500 font-mono">No database records match current queries.</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {filteredOrders.map((order) => (
                            <div 
                              key={order.id}
                              className="bg-[#0f1118]/80 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition"
                            >
                              <div className="flex flex-col lg:flex-row justify-between lg:items-start gap-4">
                                <div className="space-y-2 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-md uppercase">
                                      Order: #{order.id.slice(-6).toUpperCase()}
                                    </span>
                                    <span className={`text-[9px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-md font-bold ${
                                      order.paymentStatus === "completed" 
                                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                        : order.paymentStatus === "failed"
                                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                    }`}>
                                      {order.paymentStatus}
                                    </span>
                                    <span className="text-[9px] text-slate-500 font-mono">
                                      {new Date(order.createdAt).toLocaleString()}
                                    </span>
                                  </div>

                                  <h3 className="text-md font-serif text-slate-100 italic">
                                    {order.cakeSize} &mdash; {order.cakeFlavor} Cake
                                  </h3>

                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-1 gap-x-4 pt-1 text-xs text-slate-400">
                                    <div><strong className="text-slate-500">Client:</strong> {order.customerName}</div>
                                    <div><strong className="text-slate-500">Phone:</strong> {order.customerPhone}</div>
                                    <div><strong className="text-slate-500">Email:</strong> {order.customerEmail}</div>
                                    <div className="col-span-1 md:col-span-2 lg:col-span-3">
                                      <strong className="text-slate-500">Address:</strong> {order.deliveryAddress}
                                    </div>
                                    {order.customMessage && (
                                      <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-slate-950 p-2 border border-slate-900 rounded-lg text-[11px] mt-1 text-amber-500/80">
                                        <strong>Inscribed Message:</strong> &ldquo;{order.customMessage}&rdquo;
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="flex lg:flex-col items-end justify-between lg:justify-start gap-4 shrink-0 lg:text-right">
                                  <div>
                                    <span className="text-[10px] text-slate-500 uppercase font-mono block">Billing Total</span>
                                    <span className="text-md font-black text-emerald-400">KES {order.amount.toLocaleString()}</span>
                                    <span className="text-[9px] font-mono text-slate-500 block uppercase mt-0.5">via {order.paymentMethod}</span>
                                  </div>

                                  <div className="flex gap-2">
                                    {order.paymentStatus !== "completed" ? (
                                      <button
                                        onClick={() => handleUpdateOrderStatus(order.id, "completed")}
                                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold p-2 rounded-xl text-xs transition cursor-pointer flex items-center gap-1"
                                        title="Deliver & Mark Completed"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline">Deliver</span>
                                      </button>
                                    ) : (
                                      <button
                                        onClick={() => handleUpdateOrderStatus(order.id, "pending")}
                                        className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-slate-100 p-2 rounded-xl text-xs transition cursor-pointer flex items-center gap-1"
                                        title="Move Back to Pending"
                                      >
                                        <Clock className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline">Revert</span>
                                      </button>
                                    )}

                                    <button
                                      onClick={() => handleDeleteOrder(order.id)}
                                      className="bg-slate-900 hover:bg-rose-950/30 border border-slate-800 hover:border-rose-900/30 text-slate-500 hover:text-rose-400 p-2 rounded-xl transition cursor-pointer"
                                      title="Cancel and Delete Order"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    )}

                    {/* CAKES TAB */}
                    {activeTab === "cakes" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredCakes.map((cake) => (
                          <div 
                            key={cake.id}
                            className="bg-[#0f1118]/80 border border-slate-900 rounded-2xl overflow-hidden flex hover:border-slate-800 transition"
                          >
                            <img 
                              src={cake.image} 
                              alt={cake.name}
                              className="w-28 h-28 object-cover shrink-0 bg-slate-950"
                              referrerPolicy="no-referrer"
                            />
                            <div className="p-4 flex-1 flex flex-col justify-between overflow-hidden">
                              <div>
                                <div className="flex justify-between items-start gap-2">
                                  <span className="text-[9px] font-mono text-amber-500 uppercase tracking-widest block mb-0.5">
                                    {cake.flavor}
                                  </span>
                                  <span className="px-2 py-0.5 bg-slate-950 border border-slate-900 rounded text-[8px] text-slate-400 font-mono uppercase">
                                    {cake.tag}
                                  </span>
                                </div>
                                <h3 className="text-sm font-serif italic text-slate-100 truncate">{cake.name}</h3>
                                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mt-1">
                                  {cake.description}
                                </p>
                              </div>

                              <div className="flex justify-between items-center pt-2 mt-2 border-t border-slate-900">
                                <span className="text-xs font-bold text-slate-300">KES {cake.pricePerKg.toLocaleString()}/Kg</span>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => startEditCake(cake)}
                                    className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-500 rounded-lg transition cursor-pointer"
                                    title="Edit design details"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCake(cake.id)}
                                    className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 rounded-lg transition cursor-pointer"
                                    title="Remove design"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* USERS TAB */}
                    {activeTab === "users" && (
                      <div className="bg-[#0f1118]/80 border border-slate-900 rounded-2xl overflow-hidden">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-950 border-b border-slate-900 text-slate-400 uppercase tracking-wider font-mono text-[9px]">
                              <th className="p-4">Customer</th>
                              <th className="p-4">Phone</th>
                              <th className="p-4">Role / Type</th>
                              <th className="p-4 text-center">Orders</th>
                              <th className="p-4 text-center">Reviews</th>
                              <th className="p-4">Last Active</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-900/60">
                            {filteredUsers.map((user, index) => (
                              <tr key={index} className="hover:bg-slate-900/30 transition text-slate-300">
                                <td className="p-4">
                                  <div className="font-semibold text-slate-100">{user.name}</div>
                                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">{user.email}</div>
                                </td>
                                <td className="p-4 font-mono text-slate-400">{user.phone}</td>
                                <td className="p-4">
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${
                                    user.role === "customer" 
                                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/10" 
                                      : "bg-purple-500/10 text-purple-400 border border-purple-500/10"
                                  }`}>
                                    {user.role}
                                  </span>
                                </td>
                                <td className="p-4 text-center font-bold text-slate-200">{user.ordersCount}</td>
                                <td className="p-4 text-center font-bold text-slate-200">{user.reviewsCount}</td>
                                <td className="p-4 font-mono text-[10px] text-slate-500">
                                  {new Date(user.lastActivity).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* REVIEWS TAB */}
                    {activeTab === "reviews" && (
                      <div className="space-y-4">
                        {reviews.map((review) => (
                          <div 
                            key={review.id}
                            className="bg-[#0f1118]/80 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 transition flex justify-between items-start gap-4"
                          >
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-mono uppercase tracking-widest text-slate-400">— {review.name}</h4>
                                <span className="text-[9px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                                  {review.cakeFlavor}
                                </span>
                                <span className="text-[9px] text-slate-500 font-mono pl-2">
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <span key={s} className="text-amber-500 text-xs">
                                    {review.rating >= s ? "★" : "☆"}
                                  </span>
                                ))}
                              </div>
                              <p className="text-xs font-serif italic text-slate-300 leading-relaxed">
                                &ldquo;{review.comment}&rdquo;
                              </p>
                            </div>

                            <button
                              onClick={() => handleDeleteReview(review.id)}
                              className="bg-slate-900 hover:bg-rose-950/30 border border-slate-800 hover:border-rose-900/30 text-slate-500 hover:text-rose-400 p-2.5 rounded-xl transition cursor-pointer"
                              title="Delete review from moderation"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Cake Overlay Modal */}
      {isAddingCake && (
        <div className="fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1118] border border-slate-800/80 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col">
            <div className="flex justify-between items-center p-5 border-b border-slate-900">
              <h3 className="text-md font-serif text-slate-100 italic">
                {editingCake ? `Edit Design: ${editingCake.name}` : "Launch New Cake Design"}
              </h3>
              <button 
                onClick={() => setIsAddingCake(false)} 
                className="p-1 bg-slate-900 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCake} className="p-6 space-y-4 overflow-y-auto max-h-[70vh] custom-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-1.5">Design / Name</label>
                  <input 
                    type="text"
                    required
                    value={cakeForm.name}
                    onChange={(e) => setCakeForm({ ...cakeForm, name: e.target.value })}
                    placeholder="e.g. Lavender & Honey Salt"
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-1.5">Base Flavor</label>
                  <select
                    value={cakeForm.flavor}
                    onChange={(e) => setCakeForm({ ...cakeForm, flavor: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition cursor-pointer"
                  >
                    {CAKE_FLAVORS.map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-1.5">Base Price (KES/Kg)</label>
                  <input 
                    type="number"
                    required
                    value={cakeForm.pricePerKg}
                    onChange={(e) => setCakeForm({ ...cakeForm, pricePerKg: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-1.5">Category Tag</label>
                  <select
                    value={cakeForm.tag}
                    onChange={(e) => setCakeForm({ ...cakeForm, tag: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition cursor-pointer"
                  >
                    <option value="signature">Signature</option>
                    <option value="classic">Classic</option>
                    <option value="seasonal">Seasonal</option>
                    <option value="celebration">Celebration</option>
                  </select>
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-1.5">Artistic Description</label>
                  <textarea 
                    required
                    rows={3}
                    value={cakeForm.description}
                    onChange={(e) => setCakeForm({ ...cakeForm, description: e.target.value })}
                    placeholder="Describe the layers, design accents, frosting details..."
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-1.5">Cake Image URL</label>
                  <input 
                    type="text"
                    required
                    value={cakeForm.image}
                    onChange={(e) => setCakeForm({ ...cakeForm, image: e.target.value })}
                    placeholder="Enter image asset path or custom HTTPS URL..."
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div className="col-span-1 sm:col-span-2 border-t border-slate-900 pt-4">
                  <label className="block text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-2">Preset High-Fidelity Asset Presets</label>
                  <div className="grid grid-cols-2 gap-2">
                    {PRESET_IMAGES.map((preset, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setCakeForm({ ...cakeForm, image: preset.path })}
                        className={`p-2 rounded-lg border text-left transition cursor-pointer ${
                          cakeForm.image === preset.path 
                            ? "bg-amber-500/10 border-amber-500 text-amber-400" 
                            : "bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <div className="text-[10px] font-bold">{preset.name}</div>
                        <div className="text-[8px] font-mono text-slate-500 truncate mt-0.5">{preset.path}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => setIsAddingCake(false)}
                  className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-900 hover:border-slate-800 text-slate-400 hover:text-slate-200 py-3 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-slate-950 py-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 uppercase tracking-wider"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Design</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
