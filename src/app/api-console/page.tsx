"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { API_BASE_URL, login } from "@/lib/api";
import { clearToken, saveToken } from "@/lib/auth";
import { endpointPresets } from "@/lib/sale-app-endpoints";

type ApiResult = {
  status: number;
  statusText: string;
  body: string;
};

const TOKEN_KEY = "sale_app_token";

export default function ApiConsolePage() {
  const [selectedId, setSelectedId] = useState(endpointPresets[0]?.id ?? "");
  const selected = useMemo(
    () => endpointPresets.find((preset) => preset.id === selectedId) ?? endpointPresets[0],
    [selectedId],
  );

  const [method, setMethod] = useState(selected.method);
  const [path, setPath] = useState(selected.path);
  const [body, setBody] = useState(selected.bodyExample ?? "");
  const [token, setToken] = useState("");
  const [username, setUsername] = useState("user");
  const [password, setPassword] = useState("password");
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadFolder, setUploadFolder] = useState("documents");
  const [uploadDocumentType, setUploadDocumentType] = useState("GENERIC_FILE");
  const [uploadResult, setUploadResult] = useState<ApiResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY) ?? "";
    setToken(saved);
  }, []);

  function applyPreset(nextId: string) {
    const preset = endpointPresets.find((item) => item.id === nextId);
    if (!preset) return;
    setSelectedId(nextId);
    setMethod(preset.method);
    setPath(preset.path);
    setBody(preset.bodyExample ?? "");
    setError(null);
    setResult(null);
  }

  async function onSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const headers: Record<string, string> = {};
      if (token.trim()) {
        headers.Authorization = token.trim().startsWith("Bearer ")
          ? token.trim()
          : `Bearer ${token.trim()}`;
      }
      if (method !== "GET" && method !== "DELETE") {
        headers["Content-Type"] = "application/json";
      }

      const requestInit: RequestInit = {
        method,
        headers,
      };

      if (method !== "GET" && method !== "DELETE" && body.trim()) {
        requestInit.body = body;
      }

      const response = await fetch(`${API_BASE_URL}${path}`, requestInit);
      const responseText = await response.text();
      setResult({
        status: response.status,
        statusText: response.statusText,
        body: responseText || "(empty)",
      });
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  async function onUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUploadLoading(true);
    setUploadError(null);
    setUploadResult(null);

    try {
      if (!uploadFile) {
        throw new Error("Please choose a file first");
      }

      const formData = new FormData();
      formData.append("file", uploadFile);

      const query = new URLSearchParams({
        folder: uploadFolder,
        documentType: uploadDocumentType,
      });

      const headers: Record<string, string> = {};
      if (token.trim()) {
        headers.Authorization = token.trim().startsWith("Bearer ")
          ? token.trim()
          : `Bearer ${token.trim()}`;
      }

      const response = await fetch(`${API_BASE_URL}/api/demo/minio/upload?${query.toString()}`, {
        method: "POST",
        headers,
        body: formData,
      });

      const responseText = await response.text();
      setUploadResult({
        status: response.status,
        statusText: response.statusText,
        body: responseText || "(empty)",
      });
    } catch (submitError) {
      setUploadError(submitError instanceof Error ? submitError.message : "Upload failed");
    } finally {
      setUploadLoading(false);
    }
  }

  function useSavedToken() {
    const saved = localStorage.getItem(TOKEN_KEY) ?? "";
    setToken(saved);
  }

  function saveTokenManually() {
    localStorage.setItem(TOKEN_KEY, token.trim());
  }

  async function onLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthMessage(null);
    setAuthLoading(true);
    try {
      const response = await login({ username, password });
      const maybeToken = response.accessToken ?? response.token;
      if (typeof maybeToken !== "string" || !maybeToken.trim()) {
        throw new Error("Login success but no token returned");
      }
      setToken(maybeToken);
      saveToken(maybeToken);
      setAuthMessage("Login success. Token loaded.");
    } catch (loginError) {
      setAuthMessage(
        loginError instanceof Error ? loginError.message : "Login failed",
      );
    } finally {
      setAuthLoading(false);
    }
  }

  function onLogout() {
    clearToken();
    setToken("");
    setAuthMessage("Logged out. Token removed.");
  }

  return (
    <div className="mx-auto w-full max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Sale App API Console</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Base URL: <span className="font-medium">{API_BASE_URL}</span>
      </p>

      <div className="mt-6 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-medium">Login / Logout</h2>
        <form onSubmit={onLogin} className="mt-3 grid gap-2 sm:grid-cols-3">
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="username"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="password"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            required
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={authLoading}
              className="flex-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {authLoading ? "Logging..." : "Login"}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700"
            >
              Logout
            </button>
          </div>
        </form>
        {authMessage ? (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{authMessage}</p>
        ) : null}
      </div>

      <div className="mt-6 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-medium">Auth token</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Token luu localStorage key <code>{TOKEN_KEY}</code>.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={token}
            onChange={(event) => setToken(event.target.value)}
            placeholder="Bearer token hoặc raw jwt"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="button"
            onClick={useSavedToken}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700"
          >
            Load saved token
          </button>
          <button
            type="button"
            onClick={saveTokenManually}
            className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Save token
          </button>
        </div>
      </div>

      <form onSubmit={onSend} className="mt-6 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-medium">JSON endpoints (all controllers)</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Preset endpoint</label>
            <select
              value={selectedId}
              onChange={(event) => applyPreset(event.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {endpointPresets.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.method}] {item.label}
                </option>
              ))}
            </select>
            {selected.note ? (
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{selected.note}</p>
            ) : null}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Method</label>
            <select
              value={method}
              onChange={(event) =>
                setMethod(event.target.value as "GET" | "POST" | "PATCH" | "DELETE")
              }
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>
        </div>

        <div className="mt-3">
          <label className="mb-1 block text-sm font-medium">Path (include query if needed)</label>
          <input
            value={path}
            onChange={(event) => setPath(event.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        <div className="mt-3">
          <label className="mb-1 block text-sm font-medium">JSON body</label>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={10}
            placeholder='{"key":"value"}'
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-3 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {loading ? "Sending..." : "Send request"}
        </button>

        {error ? (
          <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </p>
        ) : null}

        {result ? (
          <div className="mt-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
            <p className="text-sm font-medium">
              Status: {result.status} {result.statusText}
            </p>
            <pre className="mt-2 max-h-96 overflow-auto rounded bg-zinc-100 p-3 text-xs dark:bg-zinc-900">
              {result.body}
            </pre>
          </div>
        ) : null}
      </form>

      <form onSubmit={onUpload} className="mt-6 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-medium">MinIO upload endpoint</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          POST <code>/api/demo/minio/upload</code> (multipart/form-data)
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Folder</label>
            <input
              value={uploadFolder}
              onChange={(event) => setUploadFolder(event.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Document type</label>
            <input
              value={uploadDocumentType}
              onChange={(event) => setUploadDocumentType(event.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
        </div>
        <div className="mt-3">
          <label className="mb-1 block text-sm font-medium">File</label>
          <input
            type="file"
            onChange={(event) => setUploadFile(event.target.files?.[0] ?? null)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <button
          type="submit"
          disabled={uploadLoading}
          className="mt-3 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {uploadLoading ? "Uploading..." : "Upload file"}
        </button>

        {uploadError ? (
          <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            {uploadError}
          </p>
        ) : null}
        {uploadResult ? (
          <div className="mt-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
            <p className="text-sm font-medium">
              Status: {uploadResult.status} {uploadResult.statusText}
            </p>
            <pre className="mt-2 max-h-96 overflow-auto rounded bg-zinc-100 p-3 text-xs dark:bg-zinc-900">
              {uploadResult.body}
            </pre>
          </div>
        ) : null}
      </form>
    </div>
  );
}
