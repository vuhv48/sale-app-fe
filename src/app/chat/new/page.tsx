"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getStoredToken } from "@/lib/auth";
import {
  AdminUserSearchItem,
  createGroupRoom,
  openDirectRoom,
  searchAdminUsersByName,
} from "@/lib/sale-app-client";

export default function NewChatChannelPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"group" | "direct">("group");

  const [peerUserId, setPeerUserId] = useState("");
  const [directKeyword, setDirectKeyword] = useState("");
  const [directResults, setDirectResults] = useState<AdminUserSearchItem[]>([]);
  const [selectedDirectUser, setSelectedDirectUser] =
    useState<AdminUserSearchItem | null>(null);
  const [searchingDirect, setSearchingDirect] = useState(false);
  const [groupCode, setGroupCode] = useState("team-new");
  const [groupName, setGroupName] = useState("Team New");
  const [memberKeyword, setMemberKeyword] = useState("");
  const [searchingMembers, setSearchingMembers] = useState(false);
  const [memberResults, setMemberResults] = useState<AdminUserSearchItem[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<AdminUserSearchItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function ensureLoggedIn(): Promise<boolean> {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login?redirect=/chat/new");
      return false;
    }
    return true;
  }

  async function handleCreateDirect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!(await ensureLoggedIn())) return;
    const targetUserId = selectedDirectUser?.id || peerUserId.trim();
    if (!targetUserId) {
      setError("Vui lòng chọn user để tạo direct channel.");
      return;
    }

    setLoading(true);
    try {
      const room = await openDirectRoom(targetUserId);
      setMessage(`Created direct room: ${room.name} (#${room.code})`);
      router.push(`/chat?room=${encodeURIComponent(room.code)}`);
    } catch (createError) {
      setError(
        createError instanceof Error ? createError.message : "Create direct room failed",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (!(await ensureLoggedIn())) return;

    setLoading(true);
    try {
      const ids = selectedMembers.map((member) => member.id);

      const room = await createGroupRoom({
        code: groupCode.trim(),
        name: groupName.trim(),
        memberUserIds: ids,
      });
      setMessage(`Created group room: ${room.name} (#${room.code})`);
      router.push(`/chat?room=${encodeURIComponent(room.code)}`);
    } catch (createError) {
      setError(
        createError instanceof Error ? createError.message : "Create group room failed",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSearchMembers() {
    setError(null);
    const keyword = memberKeyword.trim();
    if (!keyword) {
      setMemberResults([]);
      return;
    }

    if (!(await ensureLoggedIn())) return;

    setSearchingMembers(true);
    try {
      const users = await searchAdminUsersByName(keyword);
      setMemberResults(users ?? []);
    } catch (searchError) {
      setError(
        searchError instanceof Error ? searchError.message : "Search user failed",
      );
    } finally {
      setSearchingMembers(false);
    }
  }

  async function handleSearchDirectUser() {
    setError(null);
    const keyword = directKeyword.trim();
    if (!keyword) {
      setDirectResults([]);
      return;
    }

    if (!(await ensureLoggedIn())) return;

    setSearchingDirect(true);
    try {
      const users = await searchAdminUsersByName(keyword);
      setDirectResults(users ?? []);
    } catch (searchError) {
      setError(
        searchError instanceof Error ? searchError.message : "Search user failed",
      );
    } finally {
      setSearchingDirect(false);
    }
  }

  function addMember(user: AdminUserSearchItem) {
    if (selectedMembers.some((item) => item.id === user.id)) {
      return;
    }
    setSelectedMembers((prev) => [...prev, user]);
  }

  function removeMember(userId: string) {
    setSelectedMembers((prev) => prev.filter((item) => item.id !== userId));
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h1 className="h3 fw-bold mb-1">Create Chat Channel</h1>
          <p className="text-muted mb-0">Tao kenh moi va them thanh vien.</p>
        </div>
        <Link href="/chat" className="btn btn-outline-secondary">
          Back to chat
        </Link>
      </div>

      <div className="btn-group mt-4" role="group" aria-label="channel type">
        <button
          type="button"
          className={`btn ${tab === "group" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setTab("group")}
        >
          Group channel
        </button>
        <button
          type="button"
          className={`btn ${tab === "direct" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setTab("direct")}
        >
          Direct channel
        </button>
      </div>

      {error ? (
        <div className="alert alert-danger mt-3 mb-0" role="alert">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="alert alert-success mt-3 mb-0" role="alert">
          {message}
        </div>
      ) : null}

      {tab === "group" ? (
        <form onSubmit={handleCreateGroup} className="card mt-4 shadow-0 border">
          <div className="card-body">
            <h2 className="h5 mb-3">Create group channel</h2>
            <div className="d-flex flex-column gap-3">
              <input
                value={groupCode}
                onChange={(event) => setGroupCode(event.target.value)}
                className="form-control"
                placeholder="Group code (example: team-sales)"
                required
              />
              <input
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                className="form-control"
                placeholder="Group name"
                required
              />
              <textarea
                value={memberKeyword}
                onChange={(event) => setMemberKeyword(event.target.value)}
                className="form-control"
                rows={2}
                placeholder="Search user by name (example: user)"
              />
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => void handleSearchMembers()}
                  disabled={searchingMembers || !memberKeyword.trim()}
                >
                  {searchingMembers ? "Searching..." : "Search user"}
                </button>
              </div>

              <div className="card border">
                <div className="card-body p-2">
                  <div className="small fw-semibold mb-2">Search results</div>
                  {memberResults.length === 0 ? (
                    <div className="small text-muted">No result yet.</div>
                  ) : (
                    <div className="list-group list-group-light">
                      {memberResults.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                          onClick={() => addMember(user)}
                        >
                          <span>
                            {user.username}{" "}
                            <small className="text-muted">({user.id})</small>
                          </span>
                          <span className={`badge ${user.enabled ? "bg-success" : "bg-secondary"}`}>
                            {user.enabled ? "enabled" : "disabled"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="card border">
                <div className="card-body p-2">
                  <div className="small fw-semibold mb-2">Selected members</div>
                  {selectedMembers.length === 0 ? (
                    <div className="small text-muted">No members selected.</div>
                  ) : (
                    <div className="d-flex flex-wrap gap-2">
                      {selectedMembers.map((member) => (
                        <span
                          key={member.id}
                          className="badge bg-primary d-inline-flex align-items-center gap-2"
                        >
                          {member.username}
                          <button
                            type="button"
                            className="btn-close btn-close-white"
                            style={{ fontSize: "10px" }}
                            aria-label="Remove member"
                            onClick={() => removeMember(member.id)}
                          />
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Group Channel"}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <form onSubmit={handleCreateDirect} className="card mt-4 shadow-0 border">
          <div className="card-body">
            <h2 className="h5 mb-3">Create direct channel</h2>
            <div className="d-flex flex-column gap-3">
              <textarea
                value={directKeyword}
                onChange={(event) => setDirectKeyword(event.target.value)}
                className="form-control"
                rows={2}
                placeholder="Search user by name (example: user)"
              />
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={() => void handleSearchDirectUser()}
                  disabled={searchingDirect || !directKeyword.trim()}
                >
                  {searchingDirect ? "Searching..." : "Search user"}
                </button>
              </div>
              <div className="card border">
                <div className="card-body p-2">
                  <div className="small fw-semibold mb-2">Search results</div>
                  {directResults.length === 0 ? (
                    <div className="small text-muted">No result yet.</div>
                  ) : (
                    <div className="list-group list-group-light">
                      {directResults.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${
                            selectedDirectUser?.id === user.id ? "active" : ""
                          }`}
                          onClick={() => {
                            setSelectedDirectUser(user);
                            setPeerUserId(user.id);
                          }}
                        >
                          <span>
                            {user.username}{" "}
                            <small
                              className={
                                selectedDirectUser?.id === user.id
                                  ? "text-white-50"
                                  : "text-muted"
                              }
                            >
                              ({user.id})
                            </small>
                          </span>
                          <span
                            className={`badge ${
                              user.enabled ? "bg-success" : "bg-secondary"
                            }`}
                          >
                            {user.enabled ? "enabled" : "disabled"}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <input
                value={peerUserId}
                onChange={(event) => {
                  setPeerUserId(event.target.value);
                  if (!event.target.value.trim()) {
                    setSelectedDirectUser(null);
                  }
                }}
                className="form-control"
                placeholder="Peer user ID (UUID) - optional manual input"
              />
              <input
                value={selectedDirectUser?.username ?? ""}
                readOnly
                className="form-control bg-light"
                placeholder="Selected user"
              />
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Direct Channel"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
