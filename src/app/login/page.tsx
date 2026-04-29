"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import { saveToken } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  function showToast(type: "error" | "success", message: string) {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }

  function normalizeLoginError(error: unknown): string {
    if (!(error instanceof Error)) {
      return "Đăng nhập thất bại. Vui lòng thử lại.";
    }

    const raw = error.message;
    if (
      raw.includes("AUTH_FAILED") ||
      raw.toLowerCase().includes("bad credentials")
    ) {
      return "Tài khoản hoặc mật khẩu không đúng.";
    }
    if (raw.includes("TOO_MANY_REQUESTS")) {
      return "Bạn đăng nhập quá nhiều lần. Vui lòng thử lại sau.";
    }
    return "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.";
  }

  function resolveRedirectPath(): string {
    if (typeof window === "undefined") return "/";
    const query = new URLSearchParams(window.location.search);
    return query.get("redirect") || "/chat";
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setToast(null);

    try {
      const response = await login({ username, password });

      const maybeToken = response.accessToken ?? response.token;
      if (typeof maybeToken === "string") {
        saveToken(maybeToken);
        if (rememberMe) {
          localStorage.setItem("sale_app_username", username);
        } else {
          localStorage.removeItem("sale_app_username");
        }
        showToast("success", "Đăng nhập thành công.");
        router.replace(resolveRedirectPath());
        return;
      }

      showToast("error", "Đăng nhập thành công nhưng không nhận được token.");
    } catch (submitError) {
      showToast("error", normalizeLoginError(submitError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="vh-100">
      <div className="container-fluid h-custom">
        <div className="row d-flex justify-content-center align-items-center h-100">
          <div className="col-md-9 col-lg-6 col-xl-5 d-none d-lg-block">
            <img
              src="https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-login-form/draw2.webp"
              className="img-fluid"
              alt="Login illustration"
            />
          </div>
          <div className="col-md-8 col-lg-6 col-xl-4 offset-xl-1">
            <form onSubmit={onSubmit}>
              <div className="d-flex flex-row align-items-center justify-content-center justify-content-lg-start mb-4">
                <p className="lead fw-normal mb-0 me-3">Sign in with</p>
                <button type="button" className="btn btn-primary btn-floating mx-1">
                  <i className="fab fa-facebook-f" />
                </button>
                <button type="button" className="btn btn-primary btn-floating mx-1">
                  <i className="fab fa-twitter" />
                </button>
                <button type="button" className="btn btn-primary btn-floating mx-1">
                  <i className="fab fa-linkedin-in" />
                </button>
              </div>

              <div className="divider d-flex align-items-center my-4">
                <p className="text-center fw-bold mx-3 mb-0">Or</p>
              </div>

              <h1 className="h2 fw-bold mb-4">Login Sale App</h1>

              <div className="mb-4">
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  className="form-control form-control-lg bg-light"
                  placeholder="Username"
                  required
                />
              </div>

              <div className="mb-3">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="form-control form-control-lg bg-light"
                  placeholder="Password"
                  required
                />
                <div className="form-check mt-2 ms-1">
                  <input
                    id="showPassword"
                    className="form-check-input"
                    type="checkbox"
                    checked={showPassword}
                    onChange={(event) => setShowPassword(event.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="showPassword">
                    Show password
                  </label>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="form-check mb-0">
                  <input
                    id="rememberMe"
                    className="form-check-input me-2"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="rememberMe">
                    Remember me
                  </label>
                </div>
                <Link href="/change-password" className="text-body">
                  Forgot password?
                </Link>
              </div>

              <div className="text-center text-lg-start mt-4 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary btn-lg px-5"
                >
                  {loading ? "Logging in..." : "Login"}
                </button>
                <p className="small fw-bold mt-2 pt-1 mb-0">
                  Don&apos;t have an account?{" "}
                  <Link href="/register" className="link-danger">
                    Register
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>

      {toast ? (
        <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1080 }}>
          <div
            className={`toast show align-items-center text-white border-0 ${
              toast.type === "error" ? "bg-danger" : "bg-success"
            }`}
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <div className="d-flex">
              <div className="toast-body">{toast.message}</div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                onClick={() => setToast(null)}
                aria-label="Close"
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
