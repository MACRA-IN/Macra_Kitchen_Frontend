import React from "react";
import renderer, { act } from "react-test-renderer";
import OrdersScreen from "../../src/features/orders/OrdersScreen";
import OrdersSummaryCards from "../../src/features/orders/components/OrdersSummaryCards";
import OrdersFilters from "../../src/features/orders/components/OrdersFilters";
import OrderCard from "../../src/features/orders/components/OrderCard";
import OrderDetailsDrawer from "../../src/features/orders/components/OrderDetailsDrawer";
import {
  fetchOrders,
  updateOrderStatus,
  calculateOrderMetrics,
  formatINR,
  INITIAL_ORDERS,
} from "../../src/services/orders.service";

describe("Orders Service Unit Tests", () => {
  it("fetches initial orders for all stores", async () => {
    const orders = await fetchOrders({ storeId: "ALL" });
    expect(orders.length).toBeGreaterThanOrEqual(8);
    expect(orders[0]).toHaveProperty("id");
    expect(orders[0]).toHaveProperty("customer");
    expect(orders[0]).toHaveProperty("items");
    expect(orders[0]).toHaveProperty("pricing");
  });

  it("filters orders by specific dark store", async () => {
    const jubileeOrders = await fetchOrders({ storeId: "DS000001" });
    expect(jubileeOrders.length).toBeGreaterThan(0);
    jubileeOrders.forEach((order) => {
      expect(order.storeId).toBe("DS000001");
    });
  });

  it("searches orders by order ID and dish name", async () => {
    const byId = await fetchOrders({ search: "MK-1024" });
    expect(byId.some((o) => o.id === "MK-1024")).toBe(true);

    const byDish = await fetchOrders({ search: "Biryani" });
    expect(byDish.length).toBeGreaterThan(0);
    expect(
      byDish.every((o) => o.items.some((item) => item.name.toLowerCase().includes("biryani")))
    ).toBe(true);
  });

  it("calculates accurate operational summary metrics", () => {
    const metrics = calculateOrderMetrics(INITIAL_ORDERS);
    expect(metrics.total).toBe(INITIAL_ORDERS.length);
    expect(typeof metrics.confirmed).toBe("number");
    expect(typeof metrics.preparing).toBe("number");
    expect(typeof metrics.ready).toBe("number");
  });

  it("updates order status and appends timeline entry", () => {
    const updated = updateOrderStatus("MK-1024", "CONFIRMED");
    expect(updated).not.toBeNull();
    expect(updated.status).toBe("CONFIRMED");
    expect(updated.timeline.some((t) => t.stage === "Confirmed" && t.status === "ACTIVE")).toBe(
      true
    );
  });

  it("formats Indian Rupee amounts accurately", () => {
    expect(formatINR(450)).toBe("₹450.00");
    expect(formatINR(1250.5)).toBe("₹1,250.50");
  });
});

describe("OrdersSummaryCards Component", () => {
  it("renders 4 operational summary cards with correct counts", () => {
    const metrics = { total: 12, confirmed: 3, preparing: 4, ready: 2 };
    let tree;
    act(() => {
      tree = renderer.create(<OrdersSummaryCards metrics={metrics} />);
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("Total Orders");
    expect(jsonStr).toContain("12");
    expect(jsonStr).toContain("Confirmed");
    expect(jsonStr).toContain("3");
    expect(jsonStr).toContain("Preparing");
    expect(jsonStr).toContain("4");
    expect(jsonStr).toContain("Ready for Pickup");
    expect(jsonStr).toContain("2");
    act(() => {
      tree.unmount();
    });
  });
});

describe("OrdersFilters Component", () => {
  it("renders search input, status tabs with counts, and time slot options", () => {
    const onSearchChange = jest.fn();
    const onStatusChange = jest.fn();
    const onTimeSlotChange = jest.fn();

    let tree;
    act(() => {
      tree = renderer.create(
        <OrdersFilters
          search=""
          onSearchChange={onSearchChange}
          statusFilter="ALL"
          onStatusChange={onStatusChange}
          timeSlotFilter="ALL"
          onTimeSlotChange={onTimeSlotChange}
          statusCounts={{ ALL: 8, NEW: 1, PREPARING: 2 }}
        />
      );
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("Search by Order ID");
    expect(jsonStr).toContain("All Orders");
    expect(jsonStr).toContain("Preparing");
    expect(jsonStr).toContain("Lunch");
    act(() => {
      tree.unmount();
    });
  });
});

describe("OrderCard Component", () => {
  const sampleOrder = {
    id: "MK-1024",
    storeId: "DS000001",
    storeName: "Macra Jubilee Hills",
    customer: {
      name: "Anjali Sharma",
      phone: "+91 98490 12345",
      address: "Flat 402, Lotus Grandeur, Road No. 36",
      area: "Jubilee Hills, Hyderabad",
    },
    items: [
      {
        dishId: "DISH-001",
        name: "Paneer Butter Masala",
        quantity: 1,
        price: 240,
        image: "https://example.com/pbm.jpg",
      },
      {
        dishId: "DISH-002",
        name: "Butter Naan",
        quantity: 2,
        price: 45,
        image: "https://example.com/naan.jpg",
      },
    ],
    pricing: {
      subtotal: 330,
      tax: 16.5,
      deliveryCharge: 0,
      discount: 0,
      total: 346.5,
      paymentMethod: "UPI",
      paymentStatus: "PAID",
    },
    status: "PREPARING",
    timeSlot: "Lunch",
    orderTime: "12:45 PM",
  };

  it("renders order information and items preview", () => {
    const onSelect = jest.fn();
    let tree;
    act(() => {
      tree = renderer.create(
        <OrderCard order={sampleOrder} isSelected={false} onSelect={onSelect} />
      );
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("MK-1024");
    expect(jsonStr).toContain("Anjali Sharma");
    expect(jsonStr).toContain("+91 98490 12345");
    expect(jsonStr).toContain("Paneer Butter Masala");
    expect(jsonStr).toContain("Butter Naan");
    expect(jsonStr).toContain("346.50");
    act(() => {
      tree.unmount();
    });
  });
});

describe("OrderDetailsDrawer Component", () => {
  const sampleOrder = {
    id: "MK-1024",
    storeId: "DS000001",
    storeName: "Macra Jubilee Hills",
    orderDate: "Today",
    orderTime: "12:45 PM",
    customer: {
      name: "Anjali Sharma",
      phone: "+91 98490 12345",
      address: "Flat 402, Lotus Grandeur, Road No. 36, Jubilee Hills",
    },
    items: [
      {
        dishId: "DISH-001",
        name: "Paneer Butter Masala",
        quantity: 1,
        price: 240,
      },
    ],
    pricing: {
      subtotal: 240,
      tax: 12,
      deliveryCharge: 0,
      discount: 0,
      total: 252,
    },
    specialInstructions: "Less spicy, extra green chutney.",
    delivery: {
      partner: "Shadowfax Express",
      riderName: "K. Ramesh",
      riderPhone: "+91 98765 11223",
      estimatedHandover: "1:15 PM",
    },
    timeline: [
      { stage: "Order Placed", time: "12:45 PM", status: "COMPLETED" },
      { stage: "Confirmed", time: "12:47 PM", status: "COMPLETED" },
      { stage: "Preparing", time: "12:50 PM", status: "ACTIVE" },
      { stage: "Ready for Pickup", time: null, status: "PENDING" },
      { stage: "Delivered", time: null, status: "PENDING" },
    ],
    status: "PREPARING",
  };

  it("renders full order drawer details and action button", () => {
    const onClose = jest.fn();
    const onUpdateStatus = jest.fn();

    let tree;
    act(() => {
      tree = renderer.create(
        <OrderDetailsDrawer
          visible={true}
          order={sampleOrder}
          onClose={onClose}
          onUpdateStatus={onUpdateStatus}
        />
      );
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("Customer Details");
    expect(jsonStr).toContain("Anjali Sharma");
    expect(jsonStr).toContain("Special Instructions");
    expect(jsonStr).toContain("Less spicy, extra green chutney.");
    expect(jsonStr).toContain("Bill Summary");
    expect(jsonStr).toContain("Shadowfax Express");
    expect(jsonStr).toContain("Order Timeline");
    expect(jsonStr).toContain("Mark as Ready");
    act(() => {
      tree.unmount();
    });
  });
});

describe("OrdersScreen Integration", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders orders screen with summary cards, filters, and orders list", () => {
    let tree;
    act(() => {
      tree = renderer.create(<OrdersScreen selectedStore="ALL" />);
      jest.runAllTimers();
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("Orders");
    expect(jsonStr).toContain("Manage and track customer orders");
    expect(jsonStr).toContain("Total Orders");
    expect(jsonStr).toContain("MK-1024");

    act(() => {
      tree.unmount();
    });
  });
});
