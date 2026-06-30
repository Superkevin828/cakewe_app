import { CakeGalleryItem } from "./types";

// Map our beautiful high fidelity generated images
export const GALLERY_ITEMS: CakeGalleryItem[] = [
  {
    id: "g1",
    name: "Midnight Chocolate Fudge",
    flavor: "Chocolate Fudge",
    description: "A gourmet decadent chocolate fudge cake with a rich glossy chocolate drip and delicate 24k gold leaf flakes.",
    pricePerKg: 2800,
    image: "/src/assets/images/chocolate_fudge_1782828028915.jpg",
    tag: "signature"
  },
  {
    id: "g2",
    name: "Royal Crimson Red Velvet",
    flavor: "Red Velvet",
    description: "Luscious layers of cocoa-infused crimson sponge, velvet crumb, and velvety Madagascar vanilla bean cream cheese frosting.",
    pricePerKg: 3000,
    image: "/src/assets/images/red_velvet_1782828043258.jpg",
    tag: "classic"
  },
  {
    id: "g3",
    name: "Amber Gold Salted Caramel",
    flavor: "Salted Caramel Drip",
    description: "A modern tiered statement cake finished with artisanal salted caramel drip, crystalized amber shards, and textured gold dust.",
    pricePerKg: 2900,
    image: "/src/assets/images/salted_caramel_1782828058463.jpg",
    tag: "seasonal"
  },
  {
    id: "g4",
    name: "Obsidian & Gold Tiered Masterpiece",
    flavor: "Chocolate Fudge",
    description: "A breathtaking three-tiered bespoke designer creation featuring standard-setting textured charcoal black and hand-brushed gold leaf.",
    pricePerKg: 4500,
    image: "/src/assets/images/wedding_luxury_1782828070384.jpg",
    tag: "celebration"
  },
  {
    id: "g5",
    name: "Lemon Blueberry Bliss",
    flavor: "Lemon Blueberry Burst",
    description: "Zesty lemon infused sponge loaded with organic wild mountain blueberries, coated with modern slate lavender vanilla frosting.",
    pricePerKg: 2600,
    image: "/src/assets/images/red_velvet_1782828043258.jpg", // Fallback to gorgeous red velvet slice or similar
    tag: "seasonal"
  },
  {
    id: "g6",
    name: "Pistachio Matcha Cloud",
    flavor: "Matcha Pistachio Dream",
    description: "Ceremonial grade Uji matcha sponge paired with hand-ground Turkish pistachio paste and a whisper-light white chocolate frosting.",
    pricePerKg: 3200,
    image: "/src/assets/images/salted_caramel_1782828058463.jpg", // Fallback to salted caramel design
    tag: "signature"
  }
];

export const REVIEWS_DUMMY = [
  {
    id: "r1",
    name: "Amina Omondi",
    rating: 5,
    comment: "The Midnight Chocolate Fudge was the highlight of our anniversary! The gold leaf detail was extremely luxurious, and the cake was incredibly moist. Payment via M-pesa through Pesapal was super easy!",
    cakeFlavor: "Chocolate Fudge",
    createdAt: "2026-06-25T14:30:00Z"
  },
  {
    id: "r2",
    name: "Kevin Mwangi",
    rating: 5,
    comment: "We ordered the Royal Crimson Red Velvet for a birthday party. Absolute perfection! Rich cream cheese, beautiful layers, not overly sweet. Will definitely order on delivery again.",
    cakeFlavor: "Red Velvet",
    createdAt: "2026-06-28T09:15:00Z"
  },
  {
    id: "r3",
    name: "Sarah Jenkins",
    rating: 4,
    comment: "Stunning cake art. The gold drip on the Salted Caramel cake looks like something from a designer catalog. Delivered fresh, right on time. Outstanding client service!",
    cakeFlavor: "Salted Caramel Drip",
    createdAt: "2026-06-29T11:45:00Z"
  }
];
