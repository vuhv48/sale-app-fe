"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  createOrder,
  getOrder,
  listOrders,
  SalesOrder,
} from "@/lib/sale-app-client";

export default function OrdersPage() {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [customerId, setCustomerId] = useState("");
  const [skuId, setSkuId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");

  const [detailOrderId, setDetailOrderId] = useState("");
  const [detailOrder, setDetailOrder] = useState<SalesOrder | null>(null);

  async function loadOrders() {
    setLoading(true);
    setError(null);
    try {
      const page = await listOrders(0, 20);
      setOrders(page.content ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Cannot load orders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadOrders();
  }, []);

  async function handleCreateOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const created = await createOrder({
        customerId,
        note: note || undefined,
        items: [{ skuId, quantity: Number(quantity) }],
      });
      setMessage(`Created order ${created.orderNo}`);
      await loadOrders();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Create order failed");
    }
  }

  async function handleLoadDetail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setDetailOrder(null);
    try {
      const data = await getOrder(detailOrderId);
      setDetailOrder(data);
    } catch (detailError) {
      setError(detailError instanceof Error ? detailError.message : "Load order detail failed");
    }
  }

  const totalAmount = useMemo(
    () => detailOrder?.items?.reduce((sum, item) => sum + Number(item.lineTotal), 0) ?? 0,
    [detailOrder],
  );

  return (
    <div className="container py-4">
      <h1 className="h3 fw-bold mb-1">Orders</h1>
      <p className="text-muted">Tao don hang va xem danh sach don hang.</p>

      {error ? (
        <p className="alert alert-danger mt-3" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="alert alert-success mt-3" role="alert">
          {message}
        </p>
      ) : null}

      <div className="row g-4 mt-1">
        <div className="col-lg-6">
          <form onSubmit={handleCreateOrder} className="card h-100 shadow-0 border">
            <div className="card-body">
              <h2 className="h5 mb-3">Create order</h2>
              <div className="d-flex flex-column gap-3">
                <input
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value)}
                  placeholder="Customer ID (UUID)"
                  className="form-control"
                  required
                />
                <input
                  value={skuId}
                  onChange={(event) => setSkuId(event.target.value)}
                  placeholder="SKU ID (UUID)"
                  className="form-control"
                  required
                />
                <input
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  type="number"
                  min="0.001"
                  step="0.001"
                  placeholder="Quantity"
                  className="form-control"
                  required
                />
                <input
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Note"
                  className="form-control"
                />
                <button className="btn btn-primary">Create Order</button>
              </div>
            </div>
          </form>
        </div>
        <div className="col-lg-6">
          <form onSubmit={handleLoadDetail} className="card h-100 shadow-0 border">
            <div className="card-body">
              <h2 className="h5 mb-3">Order detail</h2>
              <div className="d-flex flex-column gap-3">
                <input
                  value={detailOrderId}
                  onChange={(event) => setDetailOrderId(event.target.value)}
                  placeholder="Order ID (UUID)"
                  className="form-control"
                  required
                />
                <button className="btn btn-outline-primary">Load Detail</button>
              </div>
              {detailOrder ? (
                <div className="mt-4 rounded p-3 bg-light">
                  <p className="mb-1">
                    <b>Order No:</b> {detailOrder.orderNo}
                  </p>
                  <p className="mb-1">
                    <b>Status:</b> {detailOrder.orderStatus}
                  </p>
                  <p className="mb-1">
                    <b>Customer:</b> {detailOrder.customerName} ({detailOrder.customerCode})
                  </p>
                  <p className="mb-1">
                    <b>Total:</b> {detailOrder.totalAmount}
                  </p>
                  <p className="mb-2">
                    <b>Items Total:</b> {totalAmount}
                  </p>
                  <pre className="mb-0 small" style={{ maxHeight: "220px", overflow: "auto" }}>
                    {JSON.stringify(detailOrder, null, 2)}
                  </pre>
                </div>
              ) : null}
            </div>
          </form>
        </div>
      </div>

      <div className="card mt-4 shadow-0 border">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 mb-0">Order list</h2>
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="btn btn-sm btn-outline-secondary"
            >
              Refresh
            </button>
          </div>
          {loading ? <p className="text-muted mb-2">Loading...</p> : null}
          {!loading && orders.length === 0 ? (
            <p className="text-muted mb-0">No orders found.</p>
          ) : null}
          {orders.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Order No</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Total</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="fw-medium">{order.orderNo}</td>
                      <td>
                        {order.customerName} ({order.customerCode})
                      </td>
                      <td>{order.orderStatus}</td>
                      <td>{order.totalAmount}</td>
                      <td>{new Date(order.orderDate).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
