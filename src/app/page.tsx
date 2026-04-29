import { API_BASE_URL, checkBackendConnection } from "@/lib/api";
import Link from "next/link";

export default async function Home() {
  const connection = await checkBackendConnection();

  return (
    <div className="container py-5">
      <main className="card shadow-0 border">
        <div className="card-body p-4 p-md-5">
          <h1 className="h3 fw-bold">Sale App FE dashboard</h1>
          <p className="text-muted mb-0">API base URL: {API_BASE_URL}</p>
        </div>

        <div className="px-4 px-md-5 pb-3">
          <div
            className={`alert ${connection.ok ? "alert-success" : "alert-danger"} mb-0`}
            role="alert"
          >
            <strong>
              {connection.ok ? "Backend connection OK" : "Backend connection failed"}.
            </strong>{" "}
            {connection.message}
          </div>
        </div>

        <div className="p-4 p-md-5 pt-4">
          <div className="d-flex flex-wrap gap-2">
            <Link href="/login" className="btn btn-primary">
              Login
            </Link>
            <Link href="/register" className="btn btn-outline-primary">
              Register
            </Link>
            <Link href="/change-password" className="btn btn-outline-secondary">
              Change password
            </Link>
            <Link href="/logout" className="btn btn-outline-secondary">
              Logout
            </Link>
            <Link href="/api-console" className="btn btn-outline-dark">
              API console
            </Link>
            <Link href="/products" className="btn btn-outline-dark">
              Products
            </Link>
            <Link href="/orders" className="btn btn-outline-dark">
              Orders
            </Link>
            <Link href="/chat" className="btn btn-outline-dark">
              Chat
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
