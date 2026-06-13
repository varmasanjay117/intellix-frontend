"use client";

import { useEffect, useState } from "react";
import {
  Palette,
  User,
  Bell,
  Shield,
  Mail,
  BadgeCheck,
  KeyRound,
  LogOut,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ThemeOptions } from "@/components/settings/ThemeOptions";
import { useAuthStore } from "@/store/auth.store";
import { useForgotPassword, useLogout } from "@/services/auth.service";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────────────────────────────
// Local notification preferences (UI-only, persisted to localStorage)
// ─────────────────────────────────────────────────────────────────────────────

const NOTIFY_KEY = "intellix-notification-prefs";

type NotifyPrefs = {
  productUpdates: boolean;
  assessmentAlerts: boolean;
  weeklyDigest: boolean;
};

const DEFAULT_PREFS: NotifyPrefs = {
  productUpdates: true,
  assessmentAlerts: true,
  weeklyDigest: false,
};

function useNotificationPrefs() {
  const [prefs, setPrefs] = useState<NotifyPrefs>(DEFAULT_PREFS);

  useEffect(() => {
    // Hydrate from localStorage after mount (avoids SSR/client mismatch).
    try {
      const raw = localStorage.getItem(NOTIFY_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(raw) });
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  const toggle = (key: keyof NotifyPrefs) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(NOTIFY_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return { prefs, toggle };
}

// ─────────────────────────────────────────────────────────────────────────────
// Section heading
// ─────────────────────────────────────────────────────────────────────────────

function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Palette;
  title: string;
  description: string;
}) {
  return (
    <CardHeader className="flex-row items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-muted/60 text-muted-foreground">
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
    </CardHeader>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Settings page
// ─────────────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const { prefs, toggle } = useNotificationPrefs();
  const forgotPassword = useForgotPassword();
  const logout = useLogout();

  const displayRole = user?.roleName
    ? user.roleName.charAt(0).toUpperCase() + user.roleName.slice(1)
    : "Member";

  const handleResetPassword = () => {
    if (!user?.email) {
      toast.error("No email found for your account.");
      return;
    }
    forgotPassword.mutate(
      { email: user.email },
      {
        onSuccess: () =>
          toast.success("Password reset link sent to your email."),
      },
    );
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your appearance, profile, notifications and account security.
        </p>
      </div>

      {/* ─── Appearance ─────────────────────────────────────────── */}
      <Card>
        <SectionTitle
          icon={Palette}
          title="Appearance"
          description="Choose how Intellix looks to you. System follows your device setting."
        />
        <CardContent>
          <ThemeOptions />
        </CardContent>
      </Card>

      {/* ─── Profile ────────────────────────────────────────────── */}
      <Card>
        <SectionTitle
          icon={User}
          title="Profile"
          description="Your account information."
        />
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={user?.name ?? ""} readOnly disabled />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role">Role</Label>
              <Input id="role" value={displayRole} readOnly disabled />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                value={user?.email ?? ""}
                readOnly
                disabled
                className="pl-9"
              />
            </div>
            {user?.isEmailVerified ? (
              <p className="flex items-center gap-1.5 text-xs text-success">
                <BadgeCheck className="size-3.5" /> Email verified
              </p>
            ) : (
              <p className="text-xs text-warning">Email not verified</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ─── Notifications ──────────────────────────────────────── */}
      <Card>
        <SectionTitle
          icon={Bell}
          title="Notifications"
          description="Control which email notifications you receive."
        />
        <CardContent className="divide-y divide-border py-0">
          <ToggleRow
            label="Product updates"
            description="News about new features and improvements."
            checked={prefs.productUpdates}
            onChange={() => toggle("productUpdates")}
          />
          <ToggleRow
            label="Assessment alerts"
            description="Notify me when assessments are published or attempted."
            checked={prefs.assessmentAlerts}
            onChange={() => toggle("assessmentAlerts")}
          />
          <ToggleRow
            label="Weekly digest"
            description="A weekly summary of activity and performance."
            checked={prefs.weeklyDigest}
            onChange={() => toggle("weeklyDigest")}
          />
        </CardContent>
      </Card>

      {/* ─── Security ───────────────────────────────────────────── */}
      <Card>
        <SectionTitle
          icon={Shield}
          title="Security"
          description="Manage your password and active session."
        />
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Password</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                We&apos;ll email you a secure link to reset your password.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleResetPassword}
              disabled={forgotPassword.isPending}
            >
              <KeyRound className="size-4" />
              {forgotPassword.isPending ? "Sending…" : "Reset password"}
            </Button>
          </div>

          <Separator className="bg-border" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Sign out</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Log out of your account on this device.
              </p>
            </div>
            <Button
              variant="destructive"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              <LogOut className="size-4" />
              {logout.isPending ? "Logging out…" : "Log out"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
