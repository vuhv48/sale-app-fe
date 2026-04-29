"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register } from "@/lib/api";
import { saveToken } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Confirm password does not match");
      return;
    }

    setLoading(true);
    try {
      const response = await register({
        username,
        password,
        email: email.trim() || undefined,
      });

      const maybeToken = response.accessToken ?? response.token;
      if (typeof maybeToken === "string" && maybeToken.trim()) {
        saveToken(maybeToken);
        router.replace("/chat");
        return;
      }

      router.replace("/login");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Register failed",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="vh-100">
      <div className="container h-100">
        <div className="row d-flex justify-content-center align-items-center h-100">
          <div className="col-lg-6 col-xl-5">
            <div className="card text-black" style={{ borderRadius: "25px" }}>
              <div className="card-body p-md-5">
                <h1 className="text-center h2 fw-bold mb-4">Register</h1>
                <form onSubmit={onSubmit}>
                  <div className="form-outline mb-4">
                    <label className="form-label" htmlFor="registerUsername">
                      Username
                    </label>
                    <input
                      id="registerUsername"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      className="form-control form-control-lg"
                      required
                    />
                  </div>

                  <div className="form-outline mb-4">
                    <label className="form-label" htmlFor="registerEmail">
                      Email
                    </label>
                    <input
                      id="registerEmail"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="form-control form-control-lg"
                    />
                  </div>

                  <div className="form-outline mb-4">
                    <label className="form-label" htmlFor="registerPassword">
                      Password
                    </label>
                    <input
                      id="registerPassword"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="form-control form-control-lg"
                      required
                    />
                  </div>

                  <div className="form-outline mb-4">
                    <label className="form-label" htmlFor="registerConfirm">
                      Confirm password
                    </label>
                    <input
                      id="registerConfirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      className="form-control form-control-lg"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary btn-lg w-100"
                  >
                    {loading ? "Creating..." : "Register"}
                  </button>

                  <p className="text-center text-muted mt-4 mb-0">
                    Already have an account?{" "}
                    <Link href="/login" className="fw-bold text-body">
                      <u>Login</u>
                    </Link>
                  </p>
                </form>

                {error ? (
                  <div className="alert alert-danger mt-4 mb-0" role="alert">
                    {error}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
