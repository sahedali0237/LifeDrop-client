"use client";

import { useEffect, useRef, useState } from "react";
import {
  MoreVertical,
  Ban,
  CircleCheck,
  ShieldCheck,
  UserCog,
  Crown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";

export interface ManagedUser {
  _id: string;
  name?: string;
  email?: string;
  avatar?: string;
  role?: string;
  status?: string;
}

interface UserActionsMenuProps {
  user: ManagedUser;
  isCurrentUser: boolean;
  busy?: boolean;
  onUpdateStatus: (user: ManagedUser, status: "active" | "blocked") => Promise<void>;
  onUpdateRole: (user: ManagedUser, role: "volunteer" | "admin") => Promise<void>;
}

type PendingAction =
  | { type: "block" }
  | { type: "unblock" }
  | { type: "volunteer" }
  | { type: "admin" };

/**
 * Three-dot actions dropdown for a row in the All Users table.
 * Sensitive actions are confirmed through ConfirmDialog before calling the API.
 */
export function UserActionsMenu({
  user,
  isCurrentUser,
  busy = false,
  onUpdateStatus,
  onUpdateRole,
}: UserActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isBlocked = user.status === "blocked";
  const isActive = !isBlocked;

  const actions: Array<{
    key: PendingAction["type"];
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    className?: string;
    disabled?: boolean;
    disabledReason?: string;
  }> = [
    {
      key: isBlocked ? "unblock" : "block",
      label: isBlocked ? "Unblock user" : "Block user",
      icon: isBlocked ? CircleCheck : Ban,
      className: isBlocked
        ? "text-green-700 dark:text-green-400"
        : "text-red-600 dark:text-red-400",
      disabled: isCurrentUser,
      disabledReason: "You cannot change your own account status",
    },
  ];

  if (user.role === "donor") {
    actions.push({
      key: "volunteer",
      label: "Promote to Volunteer",
      icon: UserCog,
      disabled: isCurrentUser,
      disabledReason: "You cannot change your own role",
    });
  }
  if (user.role === "donor" || user.role === "volunteer") {
    actions.push({
      key: "admin",
      label: "Promote to Admin",
      icon: Crown,
      disabled: isCurrentUser,
      disabledReason: "You cannot change your own role",
    });
  }

  const confirmCopy: Record<
    PendingAction["type"],
    { title: string; description: string; label: string; destructive: boolean }
  > = {
    block: {
      title: "Block user",
      description: `Block ${user.name || user.email || "this user"}? They will not be able to perform protected actions until unblocked.`,
      label: "Block user",
      destructive: true,
    },
    unblock: {
      title: "Unblock user",
      description: `Unblock ${user.name || user.email || "this user"}? They will regain access to protected actions.`,
      label: "Unblock user",
      destructive: false,
    },
    volunteer: {
      title: "Promote to Volunteer",
      description: `Promote ${user.name || user.email || "this user"} from Donor to Volunteer?`,
      label: "Promote",
      destructive: false,
    },
    admin: {
      title: "Promote to Admin",
      description: `Promote ${user.name || user.email || "this user"} to Admin? Admins can manage all users and donation requests.`,
      label: "Promote",
      destructive: false,
    },
  };

  const handleConfirm = async () => {
    if (!pending) return;
    setSubmitting(true);
    try {
      if (pending.type === "block") {
        await onUpdateStatus(user, "blocked");
      } else if (pending.type === "unblock") {
        await onUpdateStatus(user, "active");
      } else if (pending.type === "volunteer") {
        await onUpdateRole(user, "volunteer");
      } else if (pending.type === "admin") {
        await onUpdateRole(user, "admin");
      }
      setPending(null);
    } finally {
      setSubmitting(false);
    }
  };

  const copy = pending ? confirmCopy[pending.type] : null;

  return (
    <div className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${user.name || user.email || "user"}`}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
      >
        <MoreVertical className="size-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          className="absolute right-0 z-40 mt-1 w-52 rounded-lg border border-border bg-popover p-1 shadow-lg"
        >
          {actions.map((action) => (
            <button
              key={action.key}
              type="button"
              role="menuitem"
              disabled={action.disabled || busy}
              title={action.disabled ? action.disabledReason : undefined}
              onClick={() => {
                setOpen(false);
                setPending({ type: action.key });
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40",
                action.className || "text-foreground",
              )}
            >
              <action.icon className="size-4 shrink-0" />
              {action.label}
            </button>
          ))}
          {isActive && user.role === "admin" && actions.length === 1 && (
            <p className="px-3 py-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="mr-1 inline size-3" />
              Admins cannot be demoted
            </p>
          )}
          {isCurrentUser && (
            <p className="px-3 py-1.5 text-xs text-muted-foreground">
              This is your own account
            </p>
          )}
        </div>
      )}

      {copy && (
        <ConfirmDialog
          open={!!pending}
          onOpenChange={(next) => {
            if (!next) setPending(null);
          }}
          title={copy.title}
          description={copy.description}
          confirmLabel={copy.label}
          destructive={copy.destructive}
          isLoading={submitting}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}
