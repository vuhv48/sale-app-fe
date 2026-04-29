"use client";

import { Client, IMessage, StompSubscription } from "@stomp/stompjs";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { API_BASE_URL } from "@/lib/api";
import { getStoredToken, getTokenSubject } from "@/lib/auth";
import {
  ChatMessage,
  ChatRoom,
  getCurrentUser,
  listMyChatRooms,
  listRoomMessages,
} from "@/lib/sale-app-client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ChatPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedRoomCode, setSelectedRoomCode] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [currentUserId, setCurrentUserId] = useState("");
  const [currentUsername, setCurrentUsername] = useState("");
  const lastSendAtRef = useRef(0);
  const stompClientRef = useRef<Client | null>(null);
  const roomSubscriptionRef = useRef<StompSubscription | null>(null);

  async function loadRooms() {
    setLoadingRooms(true);
    setError(null);
    try {
      const data = await listMyChatRooms();
      setRooms(data ?? []);
      if (data && data.length > 0 && !selectedRoomCode) {
        setSelectedRoomCode(data[0].code);
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Cannot load rooms");
    } finally {
      setLoadingRooms(false);
    }
  }

  async function loadMessages(code: string, keepError = false) {
    if (!code.trim()) {
      if (!keepError) setError("Room code is required");
      return;
    }
    setLoadingMessages(true);
    if (!keepError) setError(null);
    try {
      const page = await listRoomMessages(code.trim(), 0, 50);
      setMessages(page.content ?? []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Cannot load messages");
    } finally {
      setLoadingMessages(false);
    }
  }

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login?redirect=/chat");
      return;
    }
    setIsAuthorized(true);
  }, [router]);

  useEffect(() => {
    if (!isAuthorized) return;
    void loadRooms();
  }, [isAuthorized]);

  useEffect(() => {
    if (!isAuthorized) return;
    const tokenSubject = getTokenSubject();
    if (tokenSubject && tokenSubject.trim()) {
      setCurrentUsername(tokenSubject.trim().toLowerCase());
    }
    void (async () => {
      try {
        const currentUser = await getCurrentUser();
        setCurrentUserId((currentUser.id || "").toLowerCase());
        if (currentUser.username && currentUser.username.trim()) {
          setCurrentUsername(currentUser.username.trim().toLowerCase());
        }
      } catch {
        // ignore user profile fetch errors, UI can still work
      }
    })();
  }, [isAuthorized]);

  useEffect(() => {
    if (!isAuthorized) return;
    const tokenWithPrefix = getStoredToken();
    if (!tokenWithPrefix) {
      router.replace("/login?redirect=/chat");
      return;
    }
    const token = tokenWithPrefix.replace(/^Bearer\s+/i, "").trim();
    const wsBaseUrl = API_BASE_URL.replace(/^http/, "ws");
    const wsUrl = `${wsBaseUrl}/ws/chat?token=${encodeURIComponent(token)}`;

    const client = new Client({
      brokerURL: wsUrl,
      reconnectDelay: 3000,
      onConnect: () => {
        setSocketConnected(true);
        setError(null);
      },
      onStompError: (frame) => {
        setError(frame.headers.message || "Chat connection error");
      },
      onWebSocketError: () => {
        setSocketConnected(false);
      },
      onDisconnect: () => {
        setSocketConnected(false);
      },
    });

    stompClientRef.current = client;
    client.activate();

    return () => {
      roomSubscriptionRef.current?.unsubscribe();
      roomSubscriptionRef.current = null;
      client.deactivate();
      stompClientRef.current = null;
    };
  }, [isAuthorized, router]);

  useEffect(() => {
    if (!selectedRoomCode) return;
    void loadMessages(selectedRoomCode, true);

    const client = stompClientRef.current;
    if (!client || !socketConnected) return;

    roomSubscriptionRef.current?.unsubscribe();
    roomSubscriptionRef.current = client.subscribe(
      `/topic/chat/${selectedRoomCode}`,
      (frame: IMessage) => {
        try {
          const payload = JSON.parse(frame.body) as ChatMessage;
          setMessages((prev) => {
            if (prev.some((msg) => msg.id === payload.id)) {
              return prev;
            }
            return [...prev, payload];
          });
        } catch {
          // Ignore parse errors from unexpected payload
        }
      },
    );

    return () => {
      roomSubscriptionRef.current?.unsubscribe();
      roomSubscriptionRef.current = null;
    };
  }, [selectedRoomCode]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const query = new URLSearchParams(window.location.search);
    const roomFromQuery = query.get("room");
    if (roomFromQuery && roomFromQuery.trim()) {
      setSelectedRoomCode(roomFromQuery.trim());
    }
  }, []);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.code === selectedRoomCode) ?? null,
    [rooms, selectedRoomCode],
  );

  function handleSendMessage() {
    const body = messageInput.trim();
    if (!body) return;
    if (sending) return;
    if (!selectedRoomCode) {
      setError("Vui long chon room truoc khi gui.");
      return;
    }

    const now = Date.now();
    // Guard against double-fire (click + Enter, or rapid double click)
    if (now - lastSendAtRef.current < 600) {
      return;
    }
    lastSendAtRef.current = now;

    const client = stompClientRef.current;
    if (!client || !client.connected) {
      setError("Mat ket noi chat server. Vui long doi 1-2 giay va thu lai.");
      return;
    }

    setSending(true);
    setError(null);
    try {
      client.publish({
        destination: "/app/chat.send",
        body: JSON.stringify({
          roomCode: selectedRoomCode,
          body,
        }),
      });
      setMessageInput("");
    } finally {
      window.setTimeout(() => {
        setSending(false);
      }, 250);
    }
  }

  function handleSubmitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    handleSendMessage();
  }

  if (!isAuthorized) {
    return (
      <div className="container py-5">
        <p className="text-muted mb-0">Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid py-3">
      <div className="row g-3">
        <div className="col-xl-2 col-lg-3">
          <div className="card shadow-0 border h-100">
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h5 className="mb-0 fw-bold text-primary">VuTest Socket</h5>
                <i className="fas fa-bars text-muted" />
              </div>
              <div className="list-group list-group-light">
                <Link href="/" className="list-group-item list-group-item-action px-2">
                  <i className="fas fa-gauge-high me-2 text-muted" />
                  Dashboard
                </Link>
                <Link
                  href="/products"
                  className="list-group-item list-group-item-action px-2"
                >
                  <i className="fas fa-box me-2 text-muted" />
                  Products
                </Link>
                <Link href="/orders" className="list-group-item list-group-item-action px-2">
                  <i className="fas fa-cart-shopping me-2 text-muted" />
                  Orders
                </Link>
                <Link
                  href="/chat"
                  className="list-group-item list-group-item-action active px-2"
                >
                  <i className="fas fa-comments me-2" />
                  Chat
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-10 col-lg-9">
          <div className="card shadow-0 border">
            <div className="card-body p-0">
              <div className="row g-0">
                <div className="col-md-4 border-end">
                  <div className="p-3 border-bottom d-flex align-items-center justify-content-between">
                    <h6 className="mb-0 fw-bold">Conversations</h6>
                    <div className="d-flex gap-2">
                      <Link href="/chat/new" className="btn btn-sm btn-primary">
                        New
                      </Link>
                      <button
                        type="button"
                        onClick={() => void loadRooms()}
                        className="btn btn-sm btn-outline-secondary"
                      >
                        {loadingRooms ? "..." : "Reload"}
                      </button>
                    </div>
                  </div>

                  <div className="list-group list-group-light rounded-0">
                    {rooms.length === 0 ? (
                      <div className="p-3 small text-muted">
                        {loadingRooms ? "Loading rooms..." : "No rooms found"}
                      </div>
                    ) : (
                      rooms.map((room) => (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => setSelectedRoomCode(room.code)}
                          className={`list-group-item list-group-item-action border-0 ${
                            selectedRoomCode === room.code ? "active" : ""
                          }`}
                          style={{ textAlign: "left" }}
                        >
                          <div className="d-flex w-100 justify-content-between">
                            <p className="mb-1 fw-medium">{room.name}</p>
                            <small>{room.roomType}</small>
                          </div>
                          <small>#{room.code}</small>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="col-md-8">
                  <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="mb-0 fw-bold">
                        {selectedRoom?.name ?? "Select a room"}
                      </h6>
                      <small className="text-muted">
                        {selectedRoom ? `Room code: ${selectedRoom.code}` : "No room selected"}
                      </small>
                    </div>
                    <div className="d-flex gap-2 align-items-center">
                      <span
                        className={`badge ${
                          socketConnected ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {socketConnected ? "Realtime ON" : "Realtime OFF"}
                      </span>
                      <button className="btn btn-sm btn-outline-primary" type="button">
                        <i className="fas fa-phone" />
                      </button>
                      <button className="btn btn-sm btn-outline-primary" type="button">
                        <i className="fas fa-video" />
                      </button>
                    </div>
                  </div>

                  <div
                    className="p-3"
                    style={{ minHeight: "420px", maxHeight: "420px", overflowY: "auto" }}
                  >
                    {loadingMessages ? (
                      <p className="text-muted">Loading messages...</p>
                    ) : null}
                    {!loadingMessages && messages.length === 0 ? (
                      <p className="text-muted">No messages in this room.</p>
                    ) : null}
                    {messages.map((msg) => {
                      const senderId = (msg.senderId || "").trim().toLowerCase();
                      const senderUsername = (msg.senderUsername || "")
                        .trim()
                        .toLowerCase();
                      const isCurrentUserById =
                        currentUserId.length > 0 &&
                        senderId.length > 0 &&
                        senderId === currentUserId;
                      const isCurrentUserByUsername =
                        currentUsername.length > 0 &&
                        senderUsername.length > 0 &&
                        senderUsername === currentUsername;
                      const isCurrentUser = isCurrentUserById || isCurrentUserByUsername;
                      return (
                        <div
                          key={msg.id}
                          className={`d-flex mb-3 ${
                            isCurrentUser ? "justify-content-end" : "justify-content-start"
                          }`}
                        >
                          <div
                            className={`p-2 px-3 rounded-4 ${
                              isCurrentUser ? "bg-primary text-white" : "bg-light"
                            }`}
                            style={{ maxWidth: "72%" }}
                          >
                            {!isCurrentUser ? (
                              <p className="mb-1 small fw-bold">{msg.senderUsername}</p>
                            ) : null}
                            <p className="mb-1">{msg.body}</p>
                            <small className={isCurrentUser ? "text-white-50" : "text-muted"}>
                              {new Date(msg.createdAt).toLocaleTimeString()}
                            </small>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="border-top p-3">
                    <form onSubmit={handleSubmitMessage} className="input-group">
                      <input
                        value={messageInput}
                        onChange={(event) => setMessageInput(event.target.value)}
                        type="text"
                        className="form-control"
                        placeholder="Type your message..."
                      />
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={sending || !messageInput.trim()}
                      >
                        {sending ? "Sending..." : "Send"}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {error ? (
            <div className="alert alert-danger mt-3 mb-0" role="alert">
              {error}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
