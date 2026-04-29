"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createProduct,
  createSku,
  getCurrentUser,
} from "@/lib/sale-app-client";
import { getStoredToken } from "@/lib/auth";

export default function CreateProductPage() {
  const router = useRouter();
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [productCode, setProductCode] = useState("PROD001");
  const [name, setName] = useState("Sample Product");
  const [description, setDescription] = useState("Created from frontend");

  const [skuProductId, setSkuProductId] = useState("");
  const [skuCode, setSkuCode] = useState("SKU001");
  const [skuName, setSkuName] = useState("Sample SKU");
  const [unitPrice, setUnitPrice] = useState("100000");

  useEffect(() => {
    void (async () => {
      const token = getStoredToken();
      if (!token) {
        router.replace("/login?redirect=/products/create");
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        const roles = currentUser.roles ?? [];
        const isAdmin = roles.some((role) =>
          ["ROLE_ADMIN", "ADMIN"].includes((role || "").toUpperCase()),
        );
        if (!isAdmin) {
          router.replace("/products");
          return;
        }
        setHasAccess(true);
      } catch {
        router.replace("/products");
      } finally {
        setCheckingAccess(false);
      }
    })();
  }, [router]);

  async function handleCreateProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createProduct({
        productCode,
        name,
        description,
      });
      setMessage("Created product successfully");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Create product failed");
    }
  }

  async function handleCreateSku(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createSku(skuProductId, {
        skuCode,
        skuName,
        unitPrice: Number(unitPrice),
      });
      setMessage("Created SKU successfully");
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Create SKU failed");
    }
  }

  if (checkingAccess) {
    return (
      <div className="container py-5">
        <p className="text-muted mb-0">Checking permissions...</p>
      </div>
    );
  }

  if (!hasAccess) {
    return null;
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h1 className="h3 fw-bold mb-0">Create Product / SKU</h1>
        <Link href="/products" className="btn btn-outline-secondary">
          Back to products
        </Link>
      </div>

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
          <form onSubmit={handleCreateProduct} className="card h-100 shadow-0 border">
            <div className="card-body">
              <h2 className="h5 mb-3">Create product</h2>
              <div className="d-flex flex-column gap-3">
                <input
                  value={productCode}
                  onChange={(event) => setProductCode(event.target.value)}
                  placeholder="Product code"
                  className="form-control"
                  required
                />
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Product name"
                  className="form-control"
                  required
                />
                <input
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Description"
                  className="form-control"
                />
                <button className="btn btn-primary">Create Product</button>
              </div>
            </div>
          </form>
        </div>

        <div className="col-lg-6">
          <form onSubmit={handleCreateSku} className="card h-100 shadow-0 border">
            <div className="card-body">
              <h2 className="h5 mb-3">Create SKU</h2>
              <div className="d-flex flex-column gap-3">
                <input
                  value={skuProductId}
                  onChange={(event) => setSkuProductId(event.target.value)}
                  placeholder="Product ID (UUID)"
                  className="form-control"
                  required
                />
                <input
                  value={skuCode}
                  onChange={(event) => setSkuCode(event.target.value)}
                  placeholder="SKU code"
                  className="form-control"
                  required
                />
                <input
                  value={skuName}
                  onChange={(event) => setSkuName(event.target.value)}
                  placeholder="SKU name"
                  className="form-control"
                  required
                />
                <input
                  value={unitPrice}
                  onChange={(event) => setUnitPrice(event.target.value)}
                  placeholder="Unit price"
                  type="number"
                  min="0"
                  step="0.01"
                  className="form-control"
                  required
                />
                <button className="btn btn-primary">Create SKU</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
