"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Users, Loader2, X, Shield, } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const router = useRouter();

  const { data: session } = useStore(authClient.$store.atoms.session);
  const user = session?.user ?? null;

  useEffect(() => {
    if (!user) {
      router.push("/sign-in");
      router.refresh();
    }
  }, [user, router]);

  if (!user) return null;

  // Check admin role
  if (user.role !== "admin") {
    toast.error("Access denied: Admin routes only.");
    router.push("/dashboard");
    return null;
  }

  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/dashboard/all-users");
      if (res?.data?.success) {
        setUsers(res.data.data?.users || []);
      }
    } catch (err) {
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [user?.role]);

  // Filter users
  const filteredUsers = users.filter((usr) => {
    const matchesSearch = usr.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      usr.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !filterRole || usr.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const handlePromote = async (targetUserId: string) => {
    try {
      const res = await api.post("/users/promote", { targetUserId });
      if (res?.data?.success) {
        toast.success(res.data.message);
        loadUsers();
      } else {
        toast.error(res.data?.message || "Failed to promote user");
      }
    } catch (err) {
      toast.error("Failed to promote user. Please try again.");
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <h2 className="mb-6 text-2xl font-bold text-[#0f0a14] dark:text-white">
        User Management
      </h2>

      {error && (
        <div className="bg-red-100 text-red-800 rounded-xl p-4 mb-6">
          <p>{error}</p>
        </div>
      )}

      {/* Toolbar */}
      <div className="mb-4 flex flex-col sm:flex-row gap-3 sm:gap-2">
        <div className="flex-1 sm:flex-auto">
          <div className="relative">
            <X className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users..."
              className="pl-10 w-full h-14 rounded-2xl border border-slate-200 bg-white text-[15px] text-[#140a0c] outline-none transition-all placeholder:text-slate-400 focus:border-[#e4002b] focus:ring-4 focus:ring-[#e4002b]/10 dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#ff405e] dark:focus:ring-[#ff405e]/15"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterRole || "all"}
            onChange={(e) => setFilterRole(e.target.value)}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-[15px] text-[#140a0c] dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500"
          >
            <option value="all">All Roles</option>
            <option value="donor">Donors</option>
            <option value="volunteer">Volunteers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {/* Users table */}
      {loading && (
        <div className="py-12 text-center">
          <Loader2 className="size-6 mx-auto mb-3 animate-spin" />
          <p className="text-muted-foreground/60">Loading users...</p>
        </div>
      )}

      {!loading && filteredUsers.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full rounded-lg border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="p-3 text-left font-medium text-foreground">Name</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Email</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Role</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Status</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((usr, index) => (
                <tr key={usr._id || index} className="border-b border-border">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {usr.avatar ? (
                        <img
                          src={usr.avatar}
                          alt=""
                          className="size-4 rounded-full object-cover"
                        />
                      ) : (
                        <User className="size-4" />
                      )}
                      <span>{usr.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{usr.email}</td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      usr.role === "admin"
                        ? "bg-purple-100 text-purple-800/80"
                        : usr.role === "volunteer"
                          ? "bg-blue-100 text-blue-800/80"
                          : "bg-pink-100 text-pink-800/80",
                    )}>
                      {usr.role}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      usr.status === "active" ? "bg-green-100 text-green-800/80" : "bg-red-100 text-red-800/80",
                    )}>
                      {usr.status}
                    </span>
                  </td>
                  <td className="p-3">
                    {usr.role === 'donor' && (
                      <button
                        className="rounded-md px-3 py-1.5 text-xs font-medium text-purple-600 hover:text-purple-800 transition-colors"
                        onClick={() => handlePromote(usr._id || usr.id || '')}
                        title="Promote to volunteer"
                      >
                        Promote
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-12 text-center">
          <X className="size-6 mx-auto mb-3 text-muted-opacity" />
          <p className="text-muted-foreground/60">
            {filteredUsers.length === 0 ? 'No users found matching your criteria.' : 'Loading...'}
          </p>
        </div>
      )}
    </div>
  );
}