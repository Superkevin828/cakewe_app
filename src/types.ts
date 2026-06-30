export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  cakeFlavor: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryDate: string;
  cakeFlavor: string;
  cakeSize: string;
  customMessage: string;
  fillings: string;
  frosting: string;
  paymentMethod: "delivery" | "pesapal";
  paymentStatus: "pending" | "completed" | "failed";
  pesapalReference?: string;
  amount: number;
  createdAt: string;
}

export interface CakeGalleryItem {
  id: string;
  name: string;
  flavor: string;
  description: string;
  pricePerKg: number;
  image: string;
  tag: "signature" | "classic" | "seasonal" | "celebration";
}

export const CAKE_FLAVORS = [
  "Chocolate Fudge",
  "Red Velvet",
  "Salted Caramel Drip",
  "Vanilla Bean Custard",
  "Lemon Blueberry Burst",
  "Black Forest Deluxe",
  "Coconut Lime Zest",
  "Matcha Pistachio Dream"
];

export const CAKE_SIZES = [
  { size: '1 Kg (6")', priceMultiplier: 1, servings: "6-8 servings" },
  { size: '1.5 Kg (8")', priceMultiplier: 1.4, servings: "10-12 servings" },
  { size: '2 Kg (10")', priceMultiplier: 1.8, servings: "16-20 servings" },
  { size: '3 Kg (12")', priceMultiplier: 2.6, servings: "25-30 servings" },
  { size: '2-Tier Luxury', priceMultiplier: 3.5, servings: "40+ servings" }
];

export const FILLINGS = [
  "Vanilla Bean Custard",
  "Rich Chocolate Ganache",
  "Fresh Strawberry Compote",
  "Salted Caramel Drip",
  "Tangy Lemon Curd",
  "Cream Cheese Mousse",
  "Hazelnut Praline"
];

export const FROSTINGS = [
  "Swiss Meringue Buttercream",
  "Cream Cheese Frosting",
  "Chocolate Fudge Icing",
  "Whipped White Chocolate Ganache",
  "Minimalist Naked Style",
  "Fondant Artistic Shell"
];
