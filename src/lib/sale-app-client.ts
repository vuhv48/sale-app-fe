import { API_BASE_URL } from "@/lib/api";

export type SalesSimplePage<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export type Product = {
  id: string;
  productCode: string;
  name: string;
  description?: string | null;
  active: boolean;
  createdAt: string;
};

export type SalesOrderItem = {
  id: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type SalesOrder = {
  id: string;
  orderNo: string;
  customerId: string;
  customerCode: string;
  customerName: string;
  orderStatus: string;
  orderDate: string;
  note?: string | null;
  totalAmount: number;
  items: SalesOrderItem[];
  createdAt: string;
};

export type ChatRoom = {
  id: string;
  code: string;
  name: string;
  roomType: string;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  roomCode: string;
  senderId: string;
  senderUsername: string;
  body: string;
  createdAt: string;
};

export type CurrentUserSummary = {
  id: string;
  username: string;
  dataScope?: string;
  roles?: string[];
  permissions?: string[];
};

export type AdminUserSearchItem = {
  id: string;
  username: string;
  enabled: boolean;
  dataScope?: string;
};

type RequestParams = {
  path: string;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
};

function readStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const token = localStorage.getItem("sale_app_token");
  return token && token.trim() ? token.trim() : null;
}

function parseJsonIfPossible(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

async function requestJson<T>({
  path,
  method = "GET",
  body,
  auth = true,
}: RequestParams): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = readStoredToken();
    if (token) {
      headers.Authorization = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const text = await response.text();
  const parsed = text ? parseJsonIfPossible(text) : null;

  if (!response.ok) {
    const message = typeof parsed === "string" ? parsed : JSON.stringify(parsed);
    throw new Error(`${response.status} ${response.statusText}: ${message}`);
  }

  return parsed as T;
}

export function listProducts(page = 0, size = 20) {
  return requestJson<SalesSimplePage<Product>>({
    path: `/api/products?page=${page}&size=${size}`,
  });
}

export function createProduct(payload: {
  productCode: string;
  name: string;
  description?: string;
}) {
  return requestJson<Product>({
    path: "/api/products",
    method: "POST",
    body: payload,
  });
}

export function createSku(
  productId: string,
  payload: { skuCode: string; skuName: string; unitPrice: number },
) {
  return requestJson<unknown>({
    path: `/api/products/${productId}/skus`,
    method: "POST",
    body: payload,
  });
}

export function listOrders(page = 0, size = 20) {
  return requestJson<SalesSimplePage<SalesOrder>>({
    path: `/api/orders?page=${page}&size=${size}`,
  });
}

export function getOrder(orderId: string) {
  return requestJson<SalesOrder>({
    path: `/api/orders/${orderId}`,
  });
}

export function createOrder(payload: {
  customerId: string;
  note?: string;
  items: Array<{ skuId: string; quantity: number }>;
}) {
  return requestJson<SalesOrder>({
    path: "/api/orders",
    method: "POST",
    body: payload,
  });
}

export function listMyChatRooms() {
  return requestJson<ChatRoom[]>({
    path: "/api/chat/rooms/mine",
  });
}

export function getCurrentUser() {
  return requestJson<CurrentUserSummary>({
    path: "/api/users/current",
  });
}

export function searchAdminUsersByName(name: string) {
  const query = encodeURIComponent(name.trim());
  return requestJson<AdminUserSearchItem[]>({
    path: `/api/admin/users/search?name=${query}`,
  });
}

export function openDirectRoom(peerUserId: string) {
  return requestJson<ChatRoom>({
    path: "/api/chat/direct-rooms",
    method: "POST",
    body: { peerUserId },
  });
}

export function createGroupRoom(payload: {
  code: string;
  name: string;
  memberUserIds: string[];
}) {
  return requestJson<ChatRoom>({
    path: "/api/chat/group-rooms",
    method: "POST",
    body: payload,
  });
}

export function listRoomMessages(roomCode: string, page = 0, size = 50) {
  return requestJson<SalesSimplePage<ChatMessage>>({
    path: `/api/chat/rooms/${roomCode}/messages?page=${page}&size=${size}`,
  });
}
