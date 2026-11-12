/**
 * Orders Service — Frontend Mock & Operational State Manager
 * Provides realistic Macra Kitchen customer order datasets,
 * status transitions, filtering, search, and live summary metrics.
 */

import { COLORS } from "../theme/colors";

export const ORDER_STATUSES = {
  ALL: "ALL",
  NEW: "NEW",
  CONFIRMED: "CONFIRMED",
  PREPARING: "PREPARING",
  READY: "READY",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

export const ORDER_STATUS_CONFIG = {
  NEW: {
    label: "New",
    color: COLORS.primary,
    bgColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
    variant: "primary",
    nextAction: "Accept Order",
    nextStatus: "CONFIRMED",
  },
  CONFIRMED: {
    label: "Confirmed",
    color: COLORS.primaryHover,
    bgColor: COLORS.infoBg,
    borderColor: COLORS.infoBorder,
    variant: "primary",
    nextAction: "Start Preparing",
    nextStatus: "PREPARING",
  },
  PREPARING: {
    label: "Preparing",
    color: COLORS.warning,
    bgColor: COLORS.warningBg,
    borderColor: COLORS.warningBorder,
    variant: "warning",
    nextAction: "Mark as Ready",
    nextStatus: "READY",
  },
  READY: {
    label: "Ready for Pickup",
    color: COLORS.success,
    bgColor: COLORS.successBg,
    borderColor: COLORS.successBorder,
    variant: "success",
    nextAction: "Handover to Rider",
    nextStatus: "DELIVERED",
  },
  DELIVERED: {
    label: "Delivered",
    color: COLORS.emerald600,
    bgColor: COLORS.emerald50,
    borderColor: COLORS.emerald200,
    variant: "success",
    nextAction: null,
    nextStatus: null,
  },
  CANCELLED: {
    label: "Cancelled",
    color: COLORS.danger,
    bgColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    variant: "danger",
    nextAction: null,
    nextStatus: null,
  },
};

// High-quality, reliable Indian food image assets for realistic visual representation
export const FOOD_IMAGES = {
  paneerButterMasala:
    "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80",
  butterNaan:
    "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=300&q=80",
  biryani:
    "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=300&q=80",
  chickenCurry:
    "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=300&q=80",
  dalMakhani:
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=300&q=80",
  milletBowl:
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80",
  herbChickenSalad:
    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80",
  jeeraRice:
    "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=300&q=80",
  gulabJamun:
    "https://images.unsplash.com/photo-1593701461250-d7b22dfd3a77?auto=format&fit=crop&w=300&q=80",
};

export const INITIAL_ORDERS = [
  {
    id: "MK-1024",
    storeId: "DS000001",
    storeName: "Macra Jubilee Hills",
    customer: {
      name: "Anjali Sharma",
      phone: "+91 93456 78901",
      address: "Flat 402, Aditya Elite, Road No. 36, Jubilee Hills, Hyderabad",
    },
    items: [
      {
        id: "item-1",
        name: "Paneer Butter Masala",
        image: FOOD_IMAGES.paneerButterMasala,
        quantity: 1,
        unitPrice: 280,
        total: 280,
      },
      {
        id: "item-2",
        name: "Butter Naan",
        image: FOOD_IMAGES.butterNaan,
        quantity: 2,
        unitPrice: 45,
        total: 90,
      },
      {
        id: "item-3",
        name: "Jeera Rice",
        image: FOOD_IMAGES.jeeraRice,
        quantity: 1,
        unitPrice: 120,
        total: 120,
      },
    ],
    pricing: {
      subtotal: 490,
      gst: 24.5,
      deliveryCharge: 35,
      discount: 50,
      total: 499.5,
    },
    status: "PREPARING",
    payment: {
      method: "UPI (Google Pay)",
      status: "PAID",
    },
    delivery: {
      partner: "Shadowfax Express",
      riderName: "Ramesh Kumar",
      riderPhone: "+91 98480 12345",
      estimatedHandover: "15 mins",
      instructions: "Ring bell twice, leave with security if unavailable",
    },
    specialInstructions: "Less spicy, extra green chutney and sliced onions please",
    timeSlot: "LUNCH",
    orderTime: "12:45 PM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "12:45 PM", completed: true },
      { stage: "Confirmed", time: "12:47 PM", completed: true },
      { stage: "Preparing", time: "12:50 PM", completed: true, active: true },
      { stage: "Ready for Pickup", time: "Estimated 01:05 PM", completed: false },
      { stage: "Delivered", time: "Estimated 01:25 PM", completed: false },
    ],
  },
  {
    id: "MK-1025",
    storeId: "DS000001",
    storeName: "Macra Jubilee Hills",
    customer: {
      name: "Vikram Reddy",
      phone: "+91 98765 43210",
      address: "Villa 12, Palm Meadows, Film Nagar, Hyderabad",
    },
    items: [
      {
        id: "item-4",
        name: "Hyderabadi Chicken Dum Biryani",
        image: FOOD_IMAGES.biryani,
        quantity: 2,
        unitPrice: 340,
        total: 680,
      },
      {
        id: "item-5",
        name: "Gulab Jamun (2 pcs)",
        image: FOOD_IMAGES.gulabJamun,
        quantity: 1,
        unitPrice: 80,
        total: 80,
      },
    ],
    pricing: {
      subtotal: 760,
      gst: 38,
      deliveryCharge: 0,
      discount: 75,
      total: 723,
    },
    status: "CONFIRMED",
    payment: {
      method: "Credit Card (HDFC)",
      status: "PAID",
    },
    delivery: {
      partner: "Dunzo Direct",
      riderName: "Assigned upon prep",
      riderPhone: null,
      estimatedHandover: "25 mins",
      instructions: "Call on arrival at the gate",
    },
    specialInstructions: "Include double mirchi ka salan and extra raita",
    timeSlot: "LUNCH",
    orderTime: "12:52 PM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "12:52 PM", completed: true },
      { stage: "Confirmed", time: "12:54 PM", completed: true, active: true },
      { stage: "Preparing", time: null, completed: false },
      { stage: "Ready for Pickup", time: null, completed: false },
      { stage: "Delivered", time: null, completed: false },
    ],
  },
  {
    id: "MK-1026",
    storeId: "DS000003",
    storeName: "Macra Ameerpet",
    customer: {
      name: "Sneha Patel",
      phone: "+91 91234 56789",
      address: "B-304, Green Park Apartments, Ameerpet, Hyderabad",
    },
    items: [
      {
        id: "item-6",
        name: "Herb & Garlic Grilled Chicken Salad",
        image: FOOD_IMAGES.herbChickenSalad,
        quantity: 1,
        unitPrice: 299,
        total: 299,
      },
      {
        id: "item-7",
        name: "Organic Millet Khichdi Bowl",
        image: FOOD_IMAGES.milletBowl,
        quantity: 1,
        unitPrice: 220,
        total: 220,
      },
    ],
    pricing: {
      subtotal: 519,
      gst: 25.95,
      deliveryCharge: 30,
      discount: 0,
      total: 574.95,
    },
    status: "READY",
    payment: {
      method: "UPI (PhonePe)",
      status: "PAID",
    },
    delivery: {
      partner: "Shadowfax Express",
      riderName: "K. Satish",
      riderPhone: "+91 94401 98765",
      estimatedHandover: "Rider at kitchen counter",
      instructions: "Deliver to 3rd floor, lift is operational",
    },
    specialInstructions: "Dressing on the side, no croutons",
    timeSlot: "LUNCH",
    orderTime: "12:30 PM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "12:30 PM", completed: true },
      { stage: "Confirmed", time: "12:32 PM", completed: true },
      { stage: "Preparing", time: "12:35 PM", completed: true },
      { stage: "Ready for Pickup", time: "12:58 PM", completed: true, active: true },
      { stage: "Delivered", time: "Estimated 01:15 PM", completed: false },
    ],
  },
  {
    id: "MK-1027",
    storeId: "DS000001",
    storeName: "Macra Jubilee Hills",
    customer: {
      name: "Rahul Verma",
      phone: "+91 99887 76655",
      address: "Cyber Towers Tech Park, Tower 2, Hitec City, Hyderabad",
    },
    items: [
      {
        id: "item-8",
        name: "Dal Makhani Meal Prep Box",
        image: FOOD_IMAGES.dalMakhani,
        quantity: 1,
        unitPrice: 240,
        total: 240,
      },
      {
        id: "item-9",
        name: "Butter Naan",
        image: FOOD_IMAGES.butterNaan,
        quantity: 2,
        unitPrice: 45,
        total: 90,
      },
    ],
    pricing: {
      subtotal: 330,
      gst: 16.5,
      deliveryCharge: 40,
      discount: 30,
      total: 356.5,
    },
    status: "NEW",
    payment: {
      method: "Cash on Delivery",
      status: "PENDING",
    },
    delivery: {
      partner: "Macra Fleet",
      riderName: "Pending acceptance",
      riderPhone: null,
      estimatedHandover: "30 mins",
      instructions: "Drop off at main lobby security desk",
    },
    specialInstructions: "No onions, extra napkins",
    timeSlot: "LUNCH",
    orderTime: "01:02 PM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "01:02 PM", completed: true, active: true },
      { stage: "Confirmed", time: null, completed: false },
      { stage: "Preparing", time: null, completed: false },
      { stage: "Ready for Pickup", time: null, completed: false },
      { stage: "Delivered", time: null, completed: false },
    ],
  },
  {
    id: "MK-1028",
    storeId: "DS000003",
    storeName: "Macra Ameerpet",
    customer: {
      name: "Pooja Hegde",
      phone: "+91 98200 11223",
      address: "House 5-9-22, Mythrivanam Lane, Ameerpet, Hyderabad",
    },
    items: [
      {
        id: "item-10",
        name: "Spiced Chicken Masala Meal Prep",
        image: FOOD_IMAGES.chickenCurry,
        quantity: 1,
        unitPrice: 320,
        total: 320,
      },
      {
        id: "item-11",
        name: "Jeera Rice",
        image: FOOD_IMAGES.jeeraRice,
        quantity: 1,
        unitPrice: 120,
        total: 120,
      },
    ],
    pricing: {
      subtotal: 440,
      gst: 22,
      deliveryCharge: 25,
      discount: 40,
      total: 447,
    },
    status: "PREPARING",
    payment: {
      method: "UPI (Paytm)",
      status: "PAID",
    },
    delivery: {
      partner: "Shadowfax Express",
      riderName: "N. Venkat",
      riderPhone: "+91 97001 23456",
      estimatedHandover: "10 mins",
      instructions: "Landmark: Opposite Metro Pillar 1042",
    },
    specialInstructions: "Medium spicy, well-cooked chicken",
    timeSlot: "LUNCH",
    orderTime: "12:40 PM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "12:40 PM", completed: true },
      { stage: "Confirmed", time: "12:42 PM", completed: true },
      { stage: "Preparing", time: "12:46 PM", completed: true, active: true },
      { stage: "Ready for Pickup", time: "Estimated 01:08 PM", completed: false },
      { stage: "Delivered", time: "Estimated 01:28 PM", completed: false },
    ],
  },
  {
    id: "MK-1029",
    storeId: "DS000001",
    storeName: "Macra Jubilee Hills",
    customer: {
      name: "Suresh Menon",
      phone: "+91 97654 32109",
      address: "Plot 88, Prashasan Nagar, Jubilee Hills, Hyderabad",
    },
    items: [
      {
        id: "item-12",
        name: "Hyderabadi Chicken Dum Biryani",
        image: FOOD_IMAGES.biryani,
        quantity: 3,
        unitPrice: 340,
        total: 1020,
      },
      {
        id: "item-13",
        name: "Gulab Jamun (2 pcs)",
        image: FOOD_IMAGES.gulabJamun,
        quantity: 2,
        unitPrice: 80,
        total: 160,
      },
    ],
    pricing: {
      subtotal: 1180,
      gst: 59,
      deliveryCharge: 0,
      discount: 100,
      total: 1139,
    },
    status: "DELIVERED",
    payment: {
      method: "Credit Card (ICICI)",
      status: "PAID",
    },
    delivery: {
      partner: "Dunzo Direct",
      riderName: "Md. Farhan",
      riderPhone: "+91 95500 88776",
      estimatedHandover: "Handed over at 12:35 PM",
      instructions: "Delivered directly to customer",
    },
    specialInstructions: "Extra spoons and tissues",
    timeSlot: "LUNCH",
    orderTime: "11:55 AM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "11:55 AM", completed: true },
      { stage: "Confirmed", time: "11:57 AM", completed: true },
      { stage: "Preparing", time: "12:02 PM", completed: true },
      { stage: "Ready for Pickup", time: "12:25 PM", completed: true },
      { stage: "Delivered", time: "12:48 PM", completed: true, active: true },
    ],
  },
  {
    id: "MK-1030",
    storeId: "DS000003",
    storeName: "Macra Ameerpet",
    customer: {
      name: "Divya Krishna",
      phone: "+91 90001 22334",
      address: "102, Sree Nilayam, Balkampet Road, Ameerpet, Hyderabad",
    },
    items: [
      {
        id: "item-14",
        name: "Organic Millet Khichdi Bowl",
        image: FOOD_IMAGES.milletBowl,
        quantity: 2,
        unitPrice: 220,
        total: 440,
      },
    ],
    pricing: {
      subtotal: 440,
      gst: 22,
      deliveryCharge: 25,
      discount: 0,
      total: 487,
    },
    status: "CANCELLED",
    payment: {
      method: "UPI (Google Pay)",
      status: "REFUNDED",
    },
    delivery: {
      partner: "None",
      riderName: "N/A",
      riderPhone: null,
      estimatedHandover: "Cancelled by customer",
      instructions: "Customer cancelled within 2 minutes of ordering",
    },
    specialInstructions: "Cancelled",
    timeSlot: "LUNCH",
    orderTime: "11:30 AM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "11:30 AM", completed: true },
      { stage: "Cancelled", time: "11:32 AM", completed: true, active: true },
    ],
  },
  {
    id: "MK-1031",
    storeId: "DS000001",
    storeName: "Macra Jubilee Hills",
    customer: {
      name: "Kavita Rao",
      phone: "+91 94411 22334",
      address: "Flat 501, Legend Residency, Kavuri Hills, Hyderabad",
    },
    items: [
      {
        id: "item-15",
        name: "Paneer Butter Masala",
        image: FOOD_IMAGES.paneerButterMasala,
        quantity: 1,
        unitPrice: 280,
        total: 280,
      },
      {
        id: "item-16",
        name: "Butter Naan",
        image: FOOD_IMAGES.butterNaan,
        quantity: 3,
        unitPrice: 45,
        total: 135,
      },
    ],
    pricing: {
      subtotal: 415,
      gst: 20.75,
      deliveryCharge: 35,
      discount: 25,
      total: 445.75,
    },
    status: "READY",
    payment: {
      method: "UPI (Cred)",
      status: "PAID",
    },
    delivery: {
      partner: "Macra Fleet",
      riderName: "Sunil G.",
      riderPhone: "+91 91234 99887",
      estimatedHandover: "Rider reaching in 2 mins",
      instructions: "Call when near entrance",
    },
    specialInstructions: "Crispy naans please",
    timeSlot: "LUNCH",
    orderTime: "12:38 PM",
    orderDate: "Today",
    timeline: [
      { stage: "Order Placed", time: "12:38 PM", completed: true },
      { stage: "Confirmed", time: "12:40 PM", completed: true },
      { stage: "Preparing", time: "12:45 PM", completed: true },
      { stage: "Ready for Pickup", time: "01:05 PM", completed: true, active: true },
      { stage: "Delivered", time: "Estimated 01:25 PM", completed: false },
    ],
  },
];

// In-memory operational store for demonstration state mutations
let _operationalOrders = [...INITIAL_ORDERS];
const _subscribers = new Set();

function notifySubscribers() {
  _subscribers.forEach((fn) => {
    try {
      fn([..._operationalOrders]);
    } catch {}
  });
}

export function subscribeOrders(fn) {
  _subscribers.add(fn);
  return () => _subscribers.delete(fn);
}

/**
 * Format currency in Indian Rupees
 */
export function formatINR(val) {
  const parts = (Number(val) || 0).toFixed(2).split(".");
  return `₹${Number(parts[0]).toLocaleString("en-IN")}.${parts[1]}`;
}

/**
 * Fetch orders with filters, search query, store selection
 */
export async function fetchOrders({
  storeId = "ALL",
  status = "ALL",
  search = "",
  timeSlot = "ALL",
  _dateRange = "TODAY",
} = {}) {
  // Simulate lightweight network roundtrip for smooth UI loading state
  await new Promise((resolve) => setTimeout(resolve, 120));

  let results = [..._operationalOrders];

  // Store Filter
  if (storeId && storeId !== "ALL") {
    results = results.filter(
      (o) =>
        o.storeId === storeId ||
        o.storeId?.toLowerCase() === storeId?.toLowerCase() ||
        o.storeName?.toLowerCase().includes(storeId?.toLowerCase())
    );
  }

  // Status Filter
  if (status && status !== "ALL") {
    results = results.filter((o) => o.status === status);
  }

  // Time Slot Filter
  if (timeSlot && timeSlot !== "ALL") {
    results = results.filter((o) => o.timeSlot === timeSlot);
  }

  // Search Filter: Order ID, Customer name, Phone, Dish name
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    results = results.filter((o) => {
      const matchId = o.id.toLowerCase().includes(q);
      const matchCust = o.customer.name.toLowerCase().includes(q);
      const matchPhone = o.customer.phone.toLowerCase().includes(q);
      const matchDish = o.items.some((i) => i.name.toLowerCase().includes(q));
      return matchId || matchCust || matchPhone || matchDish;
    });
  }

  return results;
}

/**
 * Advance an order's status locally with updated timeline
 */
export function updateOrderStatus(orderId, newStatus) {
  const now = new Date();
  const timeString = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  _operationalOrders = _operationalOrders.map((order) => {
    if (order.id !== orderId) return order;

    const updatedTimeline = order.timeline.map((step) => {
      if (
        (newStatus === "CONFIRMED" && step.stage === "Confirmed") ||
        (newStatus === "PREPARING" && step.stage === "Preparing") ||
        (newStatus === "READY" && step.stage === "Ready for Pickup") ||
        (newStatus === "DELIVERED" && step.stage === "Delivered")
      ) {
        return { ...step, time: timeString, completed: true, active: true, status: "ACTIVE" };
      }
      return step;
    });

    return {
      ...order,
      status: newStatus,
      timeline: updatedTimeline,
    };
  });

  notifySubscribers();
  return _operationalOrders.find((o) => o.id === orderId);
}

/**
 * Calculate summary metrics across orders
 */
export function calculateOrderMetrics(orders = []) {
  const total = orders.length;
  const newOrders = orders.filter((o) => o.status === "NEW").length;
  const confirmed = orders.filter((o) => o.status === "CONFIRMED").length;
  const preparing = orders.filter((o) => o.status === "PREPARING").length;
  const ready = orders.filter((o) => o.status === "READY").length;
  const delivered = orders.filter((o) => o.status === "DELIVERED").length;
  const cancelled = orders.filter((o) => o.status === "CANCELLED").length;

  return {
    total,
    newOrders,
    confirmed,
    preparing,
    ready,
    delivered,
    cancelled,
  };
}

/**
 * Reset operational orders to default seed state
 */
export function resetOrdersToDefault() {
  _operationalOrders = [...INITIAL_ORDERS];
  notifySubscribers();
}
