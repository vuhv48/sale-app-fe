"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCurrentUser, listProducts, Product } from "@/lib/sale-app-client";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  async function loadProducts() {
    setLoading(true);
    setError(null);
    try {
      const page = await listProducts(0, 20);
      setProducts(page.content ?? []);
    } catch (loadError) {
      const rawMessage =
        loadError instanceof Error ? loadError.message : "Cannot load products";
      if (rawMessage.includes("403") || rawMessage.toUpperCase().includes("FORBIDDEN")) {
        setError("Bạn không có quyền xem danh sách sản phẩm.");
      } else {
        setError(rawMessage);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const currentUser = await getCurrentUser();
        const roles = currentUser.roles ?? [];
        setIsAdmin(
          roles.some((role) =>
            ["ROLE_ADMIN", "ADMIN"].includes((role || "").toUpperCase()),
          ),
        );
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
      }
    })();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return products;
    return products.filter((product) => {
      const code = (product.productCode || "").toLowerCase();
      const name = (product.name || "").toLowerCase();
      const desc = (product.description || "").toLowerCase();
      return code.includes(q) || name.includes(q) || desc.includes(q);
    });
  }, [keyword, products]);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">Products</h1>
          <p className="text-muted mb-0">Catalog view theo layout e-commerce 3 cot.</p>
        </div>
        {!checkingRole && isAdmin ? (
          <Link href="/products/create" className="btn btn-primary">
            <i className="fas fa-plus me-2" />
            Create product
          </Link>
        ) : null}
      </div>

      {error ? (
        <p className="alert alert-danger mt-3" role="alert">
          {error}
        </p>
      ) : null}

      <div className="card mt-4 shadow-0 border">
        <div className="card-body">
          <div className="row g-3 align-items-center">
            <div className="col-lg-7">
              <h5 className="mb-1">Product catalog view</h5>
              <p className="text-muted mb-0 small">
                Image hien tai la placeholder. Ban se noi backend image sau.
              </p>
            </div>
            <div className="col-lg-5">
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-magnifying-glass" />
                </span>
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  className="form-control"
                  placeholder="Search by name / code"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 mt-1">
        {filteredProducts.length === 0 ? (
          <div className="col-12">
            <div className="card shadow-0 border">
              <div className="card-body text-center text-muted py-5">
                {loading ? "Loading products..." : "No products found."}
              </div>
            </div>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="col">
              <div className="card h-100 shadow-sm">
                <img
                  src={`https://placehold.co/600x400/f5f5f5/888?text=${encodeURIComponent(
                    product.productCode,
                  )}`}
                  className="card-img-top"
                  alt={product.name}
                />
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span
                      className={`badge ${
                        product.active ? "bg-success" : "bg-secondary"
                      }`}
                    >
                      {product.active ? "Active" : "Inactive"}
                    </span>
                    <small className="text-muted">{product.productCode}</small>
                  </div>
                  <h6 className="card-title mb-1">{product.name}</h6>
                  <p className="card-text text-muted small flex-grow-1">
                    {product.description || "No description yet"}
                  </p>
                  <div className="d-flex justify-content-between align-items-center mt-2 small">
                    <span className="text-muted">
                      Created: {new Date(product.createdAt).toLocaleDateString()}
                    </span>
                    <button className="btn btn-sm btn-outline-primary">View</button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
