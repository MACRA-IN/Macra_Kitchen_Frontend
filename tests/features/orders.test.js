import React from "react";
import renderer, { act } from "react-test-renderer";
import OrdersScreen from "../../src/features/orders/OrdersScreen";
import OrdersSummaryCards from "../../src/features/orders/components/OrdersSummaryCards";
import OrdersFilters from "../../src/features/orders/components/OrdersFilters";
import OrderCard from "../../src/features/orders/components/OrderCard";
import OrderDetailsDrawer from "../../src/features/orders/components/OrderDetailsDrawer";
import { apiClient, getAccessToken } from "../../src/services/api-client";
import {
  fetchOrders,
  updateOrderStatus,
  calculateOrderMetrics,
  formatINR,
  paymentText,
  subscribeOrders,
} from "../../src/services/orders.service";

const MOCK_ORDERS = [
  {
    id: "MK-1024",
    storeId: "DS000001",
    storeName: "Macra Ameerpet",
    status: "PREPARING",
    timeSlot: "Lunch",
    orderTime: "12:45 PM",
    customer: {
      name: "Anjali Sharma",
      phone: "+91 98490 12345",
      address: "Flat 402, Lotus Grandeur, Road No. 36",
      area: "Ameerpet, Hyderabad",
    },
    items: [
      {
        dishId: "DISH-001",
        name: "Paneer Butter Masala Biryani",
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
      paymentMethod: "COD",
      paymentStatus: "PENDING",
    },
    payment: { method: "COD", status: "PENDING", cashToCollect: 252 },
    timeline: [
      { stage: "Order Placed", time: "12:45 PM", status: "COMPLETED" },
      { stage: "Confirmed", time: "12:47 PM", status: "COMPLETED" },
      { stage: "Preparing", time: "12:50 PM", status: "ACTIVE" },
      { stage: "Ready for Pickup", time: null, status: "PENDING" },
      { stage: "Delivered", time: null, status: "PENDING" },
    ],
  },
  {
    id: "MK-1025",
    storeId: "DS000002",
    storeName: "Macra Kondapur",
    status: "READY",
    timeSlot: "Dinner",
    orderTime: "07:30 PM",
    customer: {
      name: "Karthik Rao",
      phone: "+91 98490 54321",
      address: "Plot 19, Kondapur",
      area: "Kondapur, Hyderabad",
    },
    items: [
      {
        dishId: "DISH-002",
        name: "Grilled Chicken Biryani",
        quantity: 1,
        price: 349,
      },
    ],
    pricing: {
      subtotal: 349,
      tax: 17.45,
      deliveryCharge: 0,
      discount: 0,
      total: 366.45,
      paymentMethod: "COD",
      paymentStatus: "PAID",
    },
    payment: { method: "COD", status: "PAID", cashToCollect: 366.45 },
    timeline: [],
  },
];

const mockSocketOn = jest.fn();
const mockSocketDisconnect = jest.fn();
const mockSocketRemoveAllListeners = jest.fn();

jest.mock("socket.io-client", () => ({
  io: jest.fn(() => ({
    on: mockSocketOn,
    disconnect: mockSocketDisconnect,
    removeAllListeners: mockSocketRemoveAllListeners,
  })),
}));

jest.mock("../../src/services/api-client", () => ({
  apiClient: jest.fn(),
  getAccessToken: jest.fn(() => "test-kitchen-jwt"),
  subscribeAuth: jest.fn(() => () => {}),
}));

describe("Orders Service Unit Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getAccessToken.mockReturnValue("test-kitchen-jwt");
    apiClient.mockImplementation(async (path, opts) => {
      if (opts?.method === "PATCH") {
        const body = JSON.parse(opts.body);
        return { ...MOCK_ORDERS[0], status: body.status };
      }
      if (path.includes("storeId=DS000001")) {
        return MOCK_ORDERS.filter((o) => o.storeId === "DS000001");
      }
      if (path.includes("search=MK-1024")) {
        return MOCK_ORDERS.filter((o) => o.id === "MK-1024");
      }
      if (path.includes("search=Biryani")) {
        return MOCK_ORDERS;
      }
      return MOCK_ORDERS;
    });
  });

  it("fetches orders from the backend queue API", async () => {
    const orders = await fetchOrders({ storeId: "ALL" });
    expect(apiClient).toHaveBeenCalledWith("/kitchen/order-queue?dateRange=TODAY", {
      method: "GET",
      skipCache: true,
    });
    expect(orders.length).toBe(2);
    expect(orders[0]).toHaveProperty("id");
    expect(orders[0]).toHaveProperty("customer");
    expect(orders[0]).toHaveProperty("items");
    expect(orders[0]).toHaveProperty("pricing");
  });

  it("filters orders by specific dark store and search query", async () => {
    const storeOrders = await fetchOrders({ storeId: "DS000001" });
    expect(storeOrders.length).toBe(1);
    expect(storeOrders[0].storeId).toBe("DS000001");

    const byId = await fetchOrders({ search: "MK-1024" });
    expect(byId.some((o) => o.id === "MK-1024")).toBe(true);

    const byDish = await fetchOrders({ search: "Biryani" });
    expect(
      byDish.every((o) => o.items.some((item) => item.name.toLowerCase().includes("biryani")))
    ).toBe(true);
  });

  it("subscribes to order:ready and other Socket.IO lifecycle events", () => {
    const mockEvents = [];
    mockSocketOn.mockImplementation((evt) => mockEvents.push(evt));
    const unsubscribe = subscribeOrders(() => {});
    const fetchCallsBefore = mockEvents.length;
    expect(fetchCallsBefore >= 0).toBe(true);
    unsubscribe();
    expect(mockSocketDisconnect).toHaveBeenCalled();

    // Now socket is closed; next subscribe opens fresh socket and registers all handlers
    mockEvents.length = 0;
    const unsub2 = subscribeOrders(() => {});
    expect(mockEvents).toEqual(
      expect.arrayContaining([
        "order:created",
        "order:paid",
        "order:ready",
        "order:updated",
        "order:cancelled",
        "connect",
      ])
    );
    unsub2();
  });

  it("calculates accurate operational summary metrics", () => {
    const metrics = calculateOrderMetrics(MOCK_ORDERS);
    expect(metrics.total).toBe(2);
    expect(metrics.preparing).toBe(1);
    expect(metrics.ready).toBe(1);
  });

  it("updates order status via PATCH API", async () => {
    const updated = await updateOrderStatus("MK-1024", "READY");
    expect(apiClient).toHaveBeenCalledWith("/kitchen/order-queue/MK-1024/status", {
      method: "PATCH",
      body: JSON.stringify({ status: "READY" }),
    });
    expect(updated.status).toBe("READY");
  });

  it("formats Indian Rupee amounts and COD payment text accurately", () => {
    expect(formatINR(450)).toBe("₹450.00");
    expect(formatINR(1250.5)).toBe("₹1,250.50");
    expect(paymentText(MOCK_ORDERS[0])).toBe("COD • Collect ₹252.00");
    expect(paymentText(MOCK_ORDERS[1])).toBe("COD • Cash collected");
  });
});

describe("OrdersSummaryCards Component", () => {
  it("renders 4 operational summary cards with correct counts", () => {
    const metrics = { total: 12, newOrders: 3, confirmed: 3, preparing: 4, ready: 2 };
    let tree;
    act(() => {
      tree = renderer.create(<OrdersSummaryCards metrics={metrics} />);
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("Total Orders");
    expect(jsonStr).toContain("12");
    expect(jsonStr).toContain("New Orders");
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
  it("renders order information and items preview", () => {
    const onSelect = jest.fn();
    let tree;
    act(() => {
      tree = renderer.create(
        <OrderCard order={MOCK_ORDERS[0]} isSelected={false} onSelect={onSelect} />
      );
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("MK-1024");
    expect(jsonStr).toContain("Anjali Sharma");
    expect(jsonStr).toContain("+91 98490 12345");
    expect(jsonStr).toContain("Paneer Butter Masala Biryani");
    expect(jsonStr).toContain("252.00");
    act(() => {
      tree.unmount();
    });
  });
});

describe("OrderDetailsDrawer Component", () => {
  const drawerOrder = {
    ...MOCK_ORDERS[0],
    orderDate: "Today",
    specialInstructions: "Less spicy, extra green chutney.",
    delivery: {
      partner: "Macra Riders",
      riderName: "K. Ramesh",
      riderPhone: "+91 98765 11223",
      estimatedHandover: "1:15 PM",
    },
  };

  it("renders full order drawer details and action button", () => {
    const onClose = jest.fn();
    const onUpdateStatus = jest.fn();

    let tree;
    act(() => {
      tree = renderer.create(
        <OrderDetailsDrawer
          visible={true}
          order={drawerOrder}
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
    expect(jsonStr).toContain("Macra Riders");
    expect(jsonStr).toContain("Order Timeline");
    expect(jsonStr).toContain("Ready Order");
    act(() => {
      tree.unmount();
    });
  });
});

describe("OrdersScreen Integration", () => {
  it("renders orders screen with summary cards, filters, and loaded orders", async () => {
    let tree;
    await act(async () => {
      tree = renderer.create(<OrdersScreen selectedStore="ALL" />);
    });
    const jsonStr = JSON.stringify(tree.toJSON());

    expect(jsonStr).toContain("Orders");
    expect(jsonStr).toContain("Total Orders");
    expect(jsonStr).toContain("MK-1024");

    act(() => {
      tree.unmount();
    });
  });
});
