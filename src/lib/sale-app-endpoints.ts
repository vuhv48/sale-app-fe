export type EndpointPreset = {
  id: string;
  label: string;
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  requiresAuth?: boolean;
  bodyExample?: string;
  note?: string;
};

export const endpointPresets: EndpointPreset[] = [
  { id: "health", label: "Health", method: "GET", path: "/api/health" },
  { id: "test-hello", label: "Test Hello", method: "GET", path: "/api/test/hello" },

  {
    id: "auth-register",
    label: "Auth Register",
    method: "POST",
    path: "/api/auth/register",
    bodyExample: JSON.stringify(
      { username: "newuser", password: "password123", email: "newuser@example.com" },
      null,
      2,
    ),
  },
  {
    id: "auth-login",
    label: "Auth Login",
    method: "POST",
    path: "/api/auth/login",
    bodyExample: JSON.stringify({ username: "user", password: "password" }, null, 2),
  },
  {
    id: "auth-refresh",
    label: "Auth Refresh",
    method: "POST",
    path: "/api/auth/refresh",
    bodyExample: JSON.stringify({ refreshToken: "<refresh_token>" }, null, 2),
  },
  {
    id: "auth-change-password",
    label: "Auth Change Password",
    method: "POST",
    path: "/api/auth/change-password",
    requiresAuth: true,
    bodyExample: JSON.stringify(
      { currentPassword: "password", newPassword: "password1234" },
      null,
      2,
    ),
  },
  {
    id: "current-user",
    label: "Current User",
    method: "GET",
    path: "/api/users/current",
    requiresAuth: true,
  },

  { id: "students-list", label: "Students List", method: "GET", path: "/api/students?page=0&size=20" },
  {
    id: "students-create",
    label: "Students Create",
    method: "POST",
    path: "/api/students",
    bodyExample: JSON.stringify({ studentCode: "SV001", fullName: "Nguyen Van A" }, null, 2),
  },
  {
    id: "batch-student-import",
    label: "Batch Student CSV Import",
    method: "POST",
    path: "/api/batch/jobs/student-csv-import",
  },

  { id: "customers-list", label: "Customers List", method: "GET", path: "/api/customers?page=0&size=20" },
  {
    id: "customers-get",
    label: "Customers Detail",
    method: "GET",
    path: "/api/customers/{customerId}",
  },
  {
    id: "customers-create",
    label: "Customers Create",
    method: "POST",
    path: "/api/customers",
    bodyExample: JSON.stringify(
      {
        customerCode: "CUST001",
        name: "ABC Company",
        phone: "0900000000",
        email: "contact@abc.com",
        taxCode: "0123456789",
        addressLine: "HCM City",
      },
      null,
      2,
    ),
  },
  {
    id: "customers-update",
    label: "Customers Update",
    method: "PATCH",
    path: "/api/customers/{customerId}",
    bodyExample: JSON.stringify({ name: "ABC Company Updated", active: true }, null, 2),
  },

  { id: "products-list", label: "Products List", method: "GET", path: "/api/products?page=0&size=20" },
  {
    id: "products-create",
    label: "Products Create",
    method: "POST",
    path: "/api/products",
    bodyExample: JSON.stringify(
      { productCode: "PROD001", name: "Phone", description: "Smartphone" },
      null,
      2,
    ),
  },
  {
    id: "products-update",
    label: "Products Update",
    method: "PATCH",
    path: "/api/products/{productId}",
    bodyExample: JSON.stringify({ name: "Phone Plus", active: true }, null, 2),
  },
  {
    id: "products-create-sku",
    label: "Products Create SKU",
    method: "POST",
    path: "/api/products/{productId}/skus",
    bodyExample: JSON.stringify(
      { skuCode: "SKU001", skuName: "Phone 128GB", unitPrice: 12000000 },
      null,
      2,
    ),
  },
  {
    id: "products-update-sku",
    label: "Products Update SKU",
    method: "PATCH",
    path: "/api/products/skus/{skuId}",
    bodyExample: JSON.stringify({ skuName: "Phone 256GB", unitPrice: 15000000, active: true }, null, 2),
  },

  { id: "orders-list", label: "Orders List", method: "GET", path: "/api/orders?page=0&size=20" },
  { id: "orders-detail", label: "Orders Detail", method: "GET", path: "/api/orders/{orderId}" },
  {
    id: "orders-create",
    label: "Orders Create",
    method: "POST",
    path: "/api/orders",
    bodyExample: JSON.stringify(
      {
        customerId: "<uuid>",
        note: "Urgent",
        items: [{ skuId: "<uuid>", quantity: 1 }],
      },
      null,
      2,
    ),
  },
  {
    id: "orders-confirm",
    label: "Orders Confirm",
    method: "PATCH",
    path: "/api/orders/{orderId}/confirm",
    bodyExample: JSON.stringify({ reason: "confirmed by admin" }, null, 2),
  },
  {
    id: "orders-cancel",
    label: "Orders Cancel",
    method: "PATCH",
    path: "/api/orders/{orderId}/cancel",
    bodyExample: JSON.stringify({ reason: "customer requested" }, null, 2),
  },

  {
    id: "admin-lock",
    label: "Admin Lock User",
    method: "POST",
    path: "/api/admin/users/{username}/lock",
    requiresAuth: true,
  },
  {
    id: "admin-unlock",
    label: "Admin Unlock User",
    method: "POST",
    path: "/api/admin/users/{username}/unlock",
    requiresAuth: true,
  },
  {
    id: "authz-resources-list",
    label: "Authz List Resources",
    method: "GET",
    path: "/api/admin/authz/resources",
    requiresAuth: true,
  },
  {
    id: "authz-resources-create",
    label: "Authz Create Resource",
    method: "POST",
    path: "/api/admin/authz/resources",
    requiresAuth: true,
    bodyExample: JSON.stringify(
      {
        resourceCode: "ORDER_VIEW",
        resourceGroup: "ORDER",
        actionCode: "VIEW",
        name: "View order",
        urlPattern: "/api/orders/**",
        httpMethod: "GET",
      },
      null,
      2,
    ),
  },
  {
    id: "authz-assign",
    label: "Authz Assign Role Resource",
    method: "POST",
    path: "/api/admin/authz/roles/{roleCode}/resources/{resourceCode}",
    requiresAuth: true,
  },
  {
    id: "authz-unassign",
    label: "Authz Unassign Role Resource",
    method: "DELETE",
    path: "/api/admin/authz/roles/{roleCode}/resources/{resourceCode}",
    requiresAuth: true,
  },

  {
    id: "chat-rooms-mine",
    label: "Chat Rooms Mine",
    method: "GET",
    path: "/api/chat/rooms/mine",
    requiresAuth: true,
  },
  {
    id: "chat-direct-room",
    label: "Chat Open Direct Room",
    method: "POST",
    path: "/api/chat/direct-rooms",
    requiresAuth: true,
    bodyExample: JSON.stringify({ peerUserId: "<uuid>" }, null, 2),
  },
  {
    id: "chat-group-room",
    label: "Chat Create Group Room",
    method: "POST",
    path: "/api/chat/group-rooms",
    requiresAuth: true,
    bodyExample: JSON.stringify(
      { code: "team-a", name: "Team A", memberUserIds: ["<uuid1>", "<uuid2>"] },
      null,
      2,
    ),
  },
  {
    id: "chat-messages",
    label: "Chat List Messages",
    method: "GET",
    path: "/api/chat/rooms/{roomCode}/messages?page=0&size=50",
    requiresAuth: true,
  },

  { id: "demo-redis-counter", label: "Demo Redis Counter", method: "GET", path: "/api/demo/redis-counter" },
  { id: "demo-redis-read", label: "Demo Redis Read", method: "GET", path: "/api/demo/redis-counter/read" },
  {
    id: "demo-redis-student-save",
    label: "Demo Redis Student Save",
    method: "POST",
    path: "/api/demo/redis-student-object",
    bodyExample: JSON.stringify({ studentCode: "SV001", fullName: "Redis Student" }, null, 2),
  },
  {
    id: "demo-redis-student-by-id",
    label: "Demo Redis Student By Id",
    method: "GET",
    path: "/api/demo/redis-student-object/{id}",
  },
  {
    id: "demo-redis-student-by-code",
    label: "Demo Redis Student By Code",
    method: "GET",
    path: "/api/demo/redis-student-object/by-code/{studentCode}",
  },
  {
    id: "demo-mongo-notes-post",
    label: "Demo Mongo Student Note Append",
    method: "POST",
    path: "/api/demo/mongo-student-notes",
    bodyExample: JSON.stringify({ studentId: "<uuid>", body: "This is a note" }, null, 2),
  },
  {
    id: "demo-mongo-notes-get",
    label: "Demo Mongo Student Note List",
    method: "GET",
    path: "/api/demo/mongo-student-notes/{studentId}",
  },
  { id: "demo-kafka-ping", label: "Demo Kafka Ping", method: "GET", path: "/api/demo/kafka-ping" },
  { id: "demo-kafka-echo", label: "Demo Kafka Echo", method: "GET", path: "/api/demo/kafka-echo" },
  { id: "demo-kafka-dlq", label: "Demo Kafka Ping DLQ", method: "GET", path: "/api/demo/kafka-ping-dlq" },
  {
    id: "demo-admin",
    label: "Demo Admin Permission",
    method: "GET",
    path: "/api/demo/admin",
    requiresAuth: true,
  },
  {
    id: "demo-user-role",
    label: "Demo User Role",
    method: "GET",
    path: "/api/demo/user-role",
    requiresAuth: true,
  },

  { id: "minio-health", label: "MinIO Health", method: "GET", path: "/api/demo/minio/health" },
  { id: "minio-preview", label: "MinIO Preview", method: "GET", path: "/api/demo/minio/preview?key=<key>" },
  {
    id: "minio-backfill",
    label: "MinIO Backfill Versions",
    method: "POST",
    path: "/api/demo/minio/backfill-versions?chunkSize=500&maxRounds=200",
  },
  {
    id: "minio-upload",
    label: "MinIO Upload (use upload form below)",
    method: "POST",
    path: "/api/demo/minio/upload",
    note: "Use multipart upload form in page",
  },
];
