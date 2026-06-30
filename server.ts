import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  getDoc,
  query,
  orderBy,
  limit,
  deleteDoc
} from "firebase/firestore";

// Read Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyATT5pAThqX1zKUq86MEXdOidFkEvFSL78",
  authDomain: "seismic-surface-8sjh2.firebaseapp.com",
  projectId: "seismic-surface-8sjh2",
  storageBucket: "seismic-surface-8sjh2.firebasestorage.app",
  messagingSenderId: "962450200681",
  appId: "1:962450200681:web:3c1ff063fd711195dbeaf8",
  firestoreDatabaseId: "ai-studio-darkvelvetcakesh-7a159ba9-1d48-49cd-b6dc-56f6481644be"
};

// Initialize Firebase App
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Admin Passphrase: velvet-admin-2026
  const adminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const password = req.headers["x-admin-password"];
    if (password === "velvet-admin-2026") {
      next();
    } else {
      res.status(401).json({ success: false, message: "Unauthorized admin access." });
    }
  };

  const GALLERY_SEEDS = [
    {
      name: "Midnight Chocolate Fudge",
      flavor: "Chocolate Fudge",
      description: "A gourmet decadent chocolate fudge cake with a rich glossy chocolate drip and delicate 24k gold leaf flakes.",
      pricePerKg: 2800,
      image: "/src/assets/images/chocolate_fudge_1782828028915.jpg",
      tag: "signature"
    },
    {
      name: "Royal Crimson Red Velvet",
      flavor: "Red Velvet",
      description: "Luscious layers of cocoa-infused crimson sponge, velvet crumb, and velvety Madagascar vanilla bean cream cheese frosting.",
      pricePerKg: 3000,
      image: "/src/assets/images/red_velvet_1782828043258.jpg",
      tag: "classic"
    },
    {
      name: "Amber Gold Salted Caramel",
      flavor: "Salted Caramel Drip",
      description: "A modern tiered statement cake finished with artisanal salted caramel drip, crystalized amber shards, and textured gold dust.",
      pricePerKg: 2900,
      image: "/src/assets/images/salted_caramel_1782828058463.jpg",
      tag: "seasonal"
    },
    {
      name: "Obsidian & Gold Tiered Masterpiece",
      flavor: "Chocolate Fudge",
      description: "A breathtaking three-tiered bespoke designer creation featuring standard-setting textured charcoal black and hand-brushed gold leaf.",
      pricePerKg: 4500,
      image: "/src/assets/images/wedding_luxury_1782828070384.jpg",
      tag: "celebration"
    },
    {
      name: "Lemon Blueberry Bliss",
      flavor: "Lemon Blueberry Burst",
      description: "Zesty lemon infused sponge loaded with organic wild mountain blueberries, coated with modern slate lavender vanilla frosting.",
      pricePerKg: 2600,
      image: "/src/assets/images/red_velvet_1782828043258.jpg",
      tag: "seasonal"
    },
    {
      name: "Pistachio Matcha Cloud",
      flavor: "Matcha Pistachio Dream",
      description: "Ceremonial grade Uji matcha sponge paired with hand-ground Turkish pistachio paste and a whisper-light white chocolate frosting.",
      pricePerKg: 3200,
      image: "/src/assets/images/salted_caramel_1782828058463.jpg",
      tag: "signature"
    }
  ];

  // API - Verify Admin Password
  app.post("/api/admin/verify", (req, res) => {
    const { password } = req.body;
    if (password === "velvet-admin-2026") {
      res.json({ success: true, message: "Verification successful" });
    } else {
      res.status(401).json({ success: false, message: "Invalid administrator credentials" });
    }
  });

  // API - Get Cakes (with auto-seeding if empty)
  app.get("/api/cakes", async (req, res) => {
    try {
      const snapshot = await getDocs(collection(db, "cakes"));
      if (snapshot.empty) {
        console.log("Seeding cakes collection with standard gallery designs...");
        const promises = GALLERY_SEEDS.map(async (cake) => {
          return addDoc(collection(db, "cakes"), cake);
        });
        await Promise.all(promises);
        
        // Re-fetch seeded list
        const freshSnapshot = await getDocs(collection(db, "cakes"));
        const seededList = freshSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        return res.json({ success: true, cakes: seededList });
      }
      
      const cakesList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      res.json({ success: true, cakes: cakesList });
    } catch (error: any) {
      console.error("Error fetching cakes:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Add Cake (Admin only)
  app.post("/api/cakes", adminAuth, async (req, res) => {
    try {
      const { name, flavor, description, pricePerKg, image, tag } = req.body;
      if (!name || !flavor || !description || !pricePerKg || !image || !tag) {
        return res.status(400).json({ success: false, message: "Missing required fields" });
      }

      const newCake = {
        name,
        flavor,
        description,
        pricePerKg: Number(pricePerKg),
        image,
        tag
      };

      const docRef = await addDoc(collection(db, "cakes"), newCake);
      res.json({ success: true, cake: { id: docRef.id, ...newCake } });
    } catch (error: any) {
      console.error("Error creating cake:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Update Cake (Admin only)
  app.put("/api/cakes/:id", adminAuth, async (req, res) => {
    try {
      const cakeRef = doc(db, "cakes", req.params.id);
      const updates = req.body;
      
      const updatedFields: any = {};
      if (updates.name !== undefined) updatedFields.name = updates.name;
      if (updates.flavor !== undefined) updatedFields.flavor = updates.flavor;
      if (updates.description !== undefined) updatedFields.description = updates.description;
      if (updates.pricePerKg !== undefined) updatedFields.pricePerKg = Number(updates.pricePerKg);
      if (updates.image !== undefined) updatedFields.image = updates.image;
      if (updates.tag !== undefined) updatedFields.tag = updates.tag;

      await updateDoc(cakeRef, updatedFields);
      res.json({ success: true, message: "Cake updated successfully" });
    } catch (error: any) {
      console.error("Error updating cake:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Delete Cake (Admin only)
  app.delete("/api/cakes/:id", adminAuth, async (req, res) => {
    try {
      const cakeRef = doc(db, "cakes", req.params.id);
      await deleteDoc(cakeRef);
      res.json({ success: true, message: "Cake deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting cake:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Get All Orders (Admin only)
  app.get("/api/orders", adminAuth, async (req, res) => {
    try {
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const ordersList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      res.json({ success: true, orders: ordersList });
    } catch (error: any) {
      console.error("Error getting all orders:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Update Order Status / Details (Admin only)
  app.put("/api/orders/:id", adminAuth, async (req, res) => {
    try {
      const orderRef = doc(db, "orders", req.params.id);
      const updates = req.body;

      const updatedFields: any = {};
      if (updates.paymentStatus !== undefined) updatedFields.paymentStatus = updates.paymentStatus;
      if (updates.deliveryAddress !== undefined) updatedFields.deliveryAddress = updates.deliveryAddress;
      if (updates.deliveryDate !== undefined) updatedFields.deliveryDate = updates.deliveryDate;
      if (updates.cakeFlavor !== undefined) updatedFields.cakeFlavor = updates.cakeFlavor;
      if (updates.cakeSize !== undefined) updatedFields.cakeSize = updates.cakeSize;
      if (updates.amount !== undefined) updatedFields.amount = Number(updates.amount);
      if (updates.customMessage !== undefined) updatedFields.customMessage = updates.customMessage;

      await updateDoc(orderRef, updatedFields);
      res.json({ success: true, message: "Order updated successfully" });
    } catch (error: any) {
      console.error("Error updating order:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Delete Order (Admin only)
  app.delete("/api/orders/:id", adminAuth, async (req, res) => {
    try {
      const orderRef = doc(db, "orders", req.params.id);
      await deleteDoc(orderRef);
      res.json({ success: true, message: "Order deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting order:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Delete Review (Admin only / Moderation)
  app.delete("/api/reviews/:id", adminAuth, async (req, res) => {
    try {
      const reviewRef = doc(db, "reviews", req.params.id);
      await deleteDoc(reviewRef);
      res.json({ success: true, message: "Review moderated and deleted successfully" });
    } catch (error: any) {
      console.error("Error deleting review:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Get Unique Users (Admin only)
  app.get("/api/users", adminAuth, async (req, res) => {
    try {
      // Fetch all orders and reviews to aggregate unique customer profiles
      const ordersSnapshot = await getDocs(collection(db, "orders"));
      const reviewsSnapshot = await getDocs(collection(db, "reviews"));

      const userMap = new Map<string, any>();

      ordersSnapshot.docs.forEach(doc => {
        const order = doc.data();
        const email = (order.customerEmail || "anonymous@velvetcrumb.com").trim().toLowerCase();
        if (!userMap.has(email)) {
          userMap.set(email, {
            name: order.customerName,
            email: email,
            phone: order.customerPhone || "N/A",
            role: "customer",
            ordersCount: 1,
            reviewsCount: 0,
            lastActivity: order.createdAt
          });
        } else {
          const user = userMap.get(email);
          user.ordersCount += 1;
          if (order.createdAt > user.lastActivity) {
            user.lastActivity = order.createdAt;
          }
        }
      });

      reviewsSnapshot.docs.forEach(doc => {
        const review = doc.data();
        // Fallback email representation or generate one
        const emailKey = `${review.name.replace(/\s+/g, "").toLowerCase()}@client.com`;
        if (!userMap.has(emailKey)) {
          userMap.set(emailKey, {
            name: review.name,
            email: emailKey,
            phone: "N/A",
            role: "reviewer",
            ordersCount: 0,
            reviewsCount: 1,
            lastActivity: review.createdAt || new Date().toISOString()
          });
        } else {
          const user = userMap.get(emailKey);
          user.reviewsCount += 1;
        }
      });

      const usersList = Array.from(userMap.values());
      res.json({ success: true, users: usersList });
    } catch (error: any) {
      console.error("Error getting users list:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Get Reviews
  app.get("/api/reviews", async (req, res) => {
    try {
      const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const reviewsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      res.json({ success: true, reviews: reviewsList });
    } catch (error: any) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Add Review
  app.post("/api/reviews", async (req, res) => {
    try {
      const { name, rating, comment, cakeFlavor } = req.body;
      if (!name || !rating || !comment || !cakeFlavor) {
        return res.status(400).json({ success: false, message: "Missing required fields" });
      }

      const newReview = {
        name,
        rating: Number(rating),
        comment,
        cakeFlavor,
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, "reviews"), newReview);
      res.json({ success: true, review: { id: docRef.id, ...newReview } });
    } catch (error: any) {
      console.error("Error saving review:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Get Order Status
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const orderRef = doc(db, "orders", req.params.id);
      const orderDoc = await getDoc(orderRef);
      if (!orderDoc.exists()) {
        return res.status(404).json({ success: false, message: "Order not found" });
      }
      res.json({ success: true, order: { id: orderDoc.id, ...orderDoc.data() } });
    } catch (error: any) {
      console.error("Error getting order:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // API - Create Order
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = req.body;
      const newOrder = {
        customerName: orderData.customerName,
        customerEmail: orderData.customerEmail,
        customerPhone: orderData.customerPhone,
        deliveryAddress: orderData.deliveryAddress,
        deliveryDate: orderData.deliveryDate,
        cakeFlavor: orderData.cakeFlavor,
        cakeSize: orderData.cakeSize,
        customMessage: orderData.customMessage || "",
        fillings: orderData.fillings,
        frosting: orderData.frosting,
        paymentMethod: orderData.paymentMethod,
        paymentStatus: "pending",
        amount: Number(orderData.amount),
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, "orders"), newOrder);
      const orderId = docRef.id;

      let paymentUrl = "";
      if (orderData.paymentMethod === "pesapal") {
        // Create simulated pesapal link
        paymentUrl = `/api/pesapal/checkout?orderId=${orderId}&amount=${newOrder.amount}`;
      }

      res.json({ 
        success: true, 
        orderId, 
        paymentUrl,
        message: "Order placed successfully" 
      });
    } catch (error: any) {
      console.error("Error creating order:", error);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // HTML Endpoint for Pesapal Payment Simulation page
  app.get("/api/pesapal/checkout", async (req, res) => {
    const { orderId, amount } = req.query;
    if (!orderId) {
      return res.status(400).send("Order ID is required");
    }

    const orderRef = doc(db, "orders", orderId as string);
    const orderDoc = await getDoc(orderRef);
    if (!orderDoc.exists()) {
      return res.status(404).send("Order not found");
    }

    const order = orderDoc.data();

    // Render a high fidelity, beautiful responsive Dark Mode Pesapal Portal
    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Pesapal Secure Sandbox Gateway</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          body {
            font-family: 'Inter', sans-serif;
            background-color: #0b0f19;
          }
        </style>
      </head>
      <body class="text-slate-100 min-h-screen flex items-center justify-center p-4">
        <div class="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
          
          <!-- Pesapal Banner -->
          <div class="bg-gradient-to-r from-orange-600 to-amber-500 p-6 flex justify-between items-center">
            <div>
              <div class="text-xs uppercase tracking-widest font-bold text-orange-100">Official Partner</div>
              <h1 class="text-2xl font-black text-white tracking-tight flex items-center gap-1">
                pesapal <span class="text-xs bg-black/30 px-2 py-0.5 rounded font-normal text-amber-200">SANDBOX SECURE</span>
              </h1>
            </div>
            <div class="bg-white/10 p-2 rounded-xl">
              <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>

          <div class="p-6 space-y-6">
            <!-- Merchant Detail -->
            <div class="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
              <div class="flex justify-between text-xs text-slate-400">
                <span>Merchant:</span>
                <span class="font-semibold text-amber-400">Dark Velvet Cake Shop</span>
              </div>
              <div class="flex justify-between text-xs text-slate-400">
                <span>Description:</span>
                <span class="font-medium text-slate-200">${order.cakeSize} ${order.cakeFlavor} Custom Cake</span>
              </div>
              <div class="flex justify-between text-xs text-slate-400">
                <span>Customer:</span>
                <span class="font-medium text-slate-200">${order.customerName}</span>
              </div>
              <div class="h-px bg-slate-800 my-2"></div>
              <div class="flex justify-between items-center pt-1">
                <span class="text-sm font-semibold text-slate-300">Total Amount:</span>
                <span class="text-xl font-bold text-emerald-400">KES ${Number(amount).toLocaleString()}</span>
              </div>
            </div>

            <!-- Card Simulation Form -->
            <div class="space-y-4">
              <div class="text-xs font-semibold text-slate-400 tracking-wider uppercase">Secure Payment Simulation</div>
              
              <div class="space-y-3">
                <label class="block text-xs font-medium text-slate-400">Select Mock Payment Method</label>
                <div class="grid grid-cols-2 gap-3">
                  <div class="p-3 bg-slate-950 border border-amber-500/30 rounded-xl flex items-center gap-2 cursor-pointer">
                    <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span class="text-xs font-semibold text-slate-200">M-PESA / Mobile</span>
                  </div>
                  <div class="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-2 cursor-not-allowed opacity-50">
                    <span class="w-2.5 h-2.5 rounded-full bg-slate-600"></span>
                    <span class="text-xs font-medium text-slate-400">Visa / Mastercard</span>
                  </div>
                </div>
              </div>

              <div class="bg-amber-500/10 border border-amber-500/20 text-amber-200 p-3 rounded-xl text-xs flex gap-2">
                <svg class="w-5 h-5 shrink-0 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>You are in Pesapal Developer Sandbox Mode. Click a scenario below to complete your checkout testing flow.</span>
              </div>
            </div>

            <!-- Action buttons -->
            <div class="space-y-3 pt-2">
              <button onclick="handlePayment('completed')" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl transition duration-200 shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Simulate Successful Payment
              </button>
              
              <button onclick="handlePayment('failed')" class="w-full bg-rose-900/50 hover:bg-rose-900 text-rose-200 font-semibold py-3 px-4 rounded-xl border border-rose-800/60 transition duration-200 flex items-center justify-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Simulate Declined Payment
              </button>
            </div>
          </div>

          <div class="bg-slate-950 px-6 py-4 border-t border-slate-800 text-center">
            <p class="text-[10px] text-slate-500">
              Secured by TLS 1.3 Encryption. Powered by Pesapal Ltd. All rights reserved.
            </p>
          </div>
        </div>

        <script>
          function handlePayment(status) {
            const orderId = "${orderId}";
            const trackingId = "PESA-" + Math.floor(Math.random() * 90000000 + 10000000);
            window.location.href = "/api/pesapal/callback?orderId=" + orderId + "&trackingId=" + trackingId + "&status=" + status;
          }
        </script>
      </body>
      </html>
    `;
    res.send(html);
  });

  // Callback URL from Pesapal
  app.get("/api/pesapal/callback", async (req, res) => {
    const { orderId, trackingId, status } = req.query;
    if (!orderId || !trackingId || !status) {
      return res.status(400).send("Callback is missing parameters.");
    }

    try {
      const orderRef = doc(db, "orders", orderId as string);
      const updatedStatus = status === "completed" ? "completed" : "failed";

      await updateDoc(orderRef, {
        paymentStatus: updatedStatus,
        pesapalReference: trackingId as string
      });

      // Redirect back to user's frontend with success flags
      res.redirect(`/?order_completed=true&order_id=${orderId}&payment_status=${updatedStatus}&reference=${trackingId}`);
    } catch (error: any) {
      console.error("Error processing callback:", error);
      res.status(500).send("Error completing the order: " + error.message);
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
