"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { SafeGuardDTO } from "@/lib/pdpo";
import type {
  AuditLogEntry,
  ClientSite,
  DeploymentRecord,
  GuardReview,
  HandlerProfile,
  InspectionLog,
  PortalUser,
  UserRole,
} from "@/lib/portal-types";
import { Icon } from "@/components/ui/Icon";
import { GuardPassportPanel } from "./GuardPassportPanel";
import { ReviewsFeedbackPanel } from "./ReviewsFeedbackPanel";
import { AdminOpsPanel, ClientFeedbackPanel, HandlerOpsPanel } from "./RoleWorkspacesPanel";

interface DemoAccount {
  id: string;
  role: UserRole;
  phone: string;
  nameBn: string;
  nameEn: string;
}

interface PortalStatePayload {
  authenticated: boolean;
  user: PortalUser | null;
  guards: SafeGuardDTO[];
  handlers: HandlerProfile[];
  sites: ClientSite[];
  deployments: DeploymentRecord[];
  reviews: GuardReview[];
  inspections: InspectionLog[];
  auditLogs: AuditLogEntry[];
}

export function PortalClient({ locale, d }: { locale: Locale; d: Dictionary }) {
  const pt = d.portal;
  const [loading, setLoading] = useState(true);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);
  const [state, setState] = useState<PortalStatePayload | null>(null);
  const [selectedGuardId, setSelectedGuardId] = useState("g-1");
  const [activeTab, setActiveTab] = useState<"passport" | "reviews" | "handler" | "client" | "admin">("passport");

  const [phone, setPhone] = useState("01711000101");
  const [otp, setOtp] = useState("123456");
  const [authError, setAuthError] = useState<string | null>(null);

  const loadState = useCallback(async () => {
    try {
      const sessRes = await fetch("/api/auth/session", { cache: "no-store" });
      const sessData = (await sessRes.json()) as { user: PortalUser | null; demoAccounts: DemoAccount[] };
      setDemoAccounts(sessData.demoAccounts ?? []);

      if (!sessData.user) {
        setState(null);
        return;
      }

      const stateRes = await fetch("/api/portal/state", { cache: "no-store" });
      if (stateRes.ok) {
        const data = (await stateRes.json()) as PortalStatePayload;
        setState(data);
        if (data.user?.role === "guard") {
          const ownGuard = data.guards.find((g) => g.userId === data.user?.id);
          if (ownGuard) setSelectedGuardId(ownGuard.id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then(async (sessData: { user: PortalUser | null; demoAccounts: DemoAccount[] }) => {
        if (!active) return;
        setDemoAccounts(sessData.demoAccounts ?? []);
        if (!sessData.user) {
          setState(null);
          return;
        }
        const stateRes = await fetch("/api/portal/state", { cache: "no-store" });
        if (active && stateRes.ok) {
          const data = (await stateRes.json()) as PortalStatePayload;
          setState(data);
          if (data.user?.role === "guard") {
            const ownGuard = data.guards.find((g) => g.userId === data.user?.id);
            if (ownGuard) setSelectedGuardId(ownGuard.id);
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function signInWithUser(userId: string) {
    setAuthError(null);
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    if (res.ok) {
      setActiveTab("passport");
      await loadState();
    }
  }

  async function signInWithPhone(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setAuthError(err.error ?? "Login failed");
      return;
    }
    setActiveTab("passport");
    await loadState();
  }

  async function signOut() {
    await fetch("/api/auth/session", { method: "DELETE" });
    setState(null);
    await loadState();
  }

  if (loading) {
    return <div className="rounded-2xl border border-ink-200 bg-white p-10 text-center text-ink-500">...</div>;
  }

  if (!state?.user) {
    return (
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="rounded-3xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
          <h2 className="text-xl font-bold text-navy-900">{pt.login.heading}</h2>
          <p className="mt-1.5 text-sm text-ink-600">{pt.login.subheading}</p>

          <div className="mt-6">
            <p className="text-xs font-bold text-brand-700">{pt.login.quickSwitch}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => signInWithUser(acc.id)}
                  className="flex items-center justify-between rounded-2xl border border-ink-200 bg-paper p-4 text-left transition-colors hover:border-brand-400 hover:bg-brand-50"
                >
                  <div>
                    <span className="block text-xs font-bold text-brand-700">{pt.login.roles[acc.role]}</span>
                    <span className="mt-0.5 block font-semibold text-navy-900">
                      {locale === "bn" ? acc.nameBn : acc.nameEn}
                    </span>
                    <span className="font-mono text-xs text-ink-500">{acc.phone}</span>
                  </div>
                  <Icon name="arrow-right" className="size-4 text-brand-700" />
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={signInWithPhone} className="mt-8 space-y-4 border-t border-ink-100 pt-6">
            {authError && (
              <p className="rounded-xl bg-alert-50 px-4 py-2.5 text-sm text-alert-700" role="alert">
                {authError}
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold text-navy-900">
                {pt.login.phoneLabel}
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-ink-300 px-3.5"
                />
              </label>
              <label className="text-sm font-semibold text-navy-900">
                {pt.login.otpLabel}
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-ink-300 px-3.5 font-mono"
                />
              </label>
            </div>
            <button type="submit" className="min-h-11 rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white">
              {pt.login.signInBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const user = state.user;
  const activeGuard = state.guards.find((g) => g.id === selectedGuardId) ?? state.guards[0];

  const tabs = [
    { id: "passport" as const, label: pt.tabs.passport, show: true },
    { id: "reviews" as const, label: pt.tabs.reviews, show: true },
    { id: "handler" as const, label: pt.tabs.handlerDesk, show: user.role === "handler" || user.role === "admin" },
    { id: "client" as const, label: pt.tabs.clientDesk, show: user.role === "client" || user.role === "admin" },
    { id: "admin" as const, label: pt.tabs.adminDesk, show: user.role === "admin" },
  ].filter((t) => t.show);

  return (
    <div className="space-y-6">
      {/* Signed-in Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-200 bg-white p-4 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-navy-900 text-gold-300">
            <Icon name="user-check" className="size-5" />
          </span>
          <div>
            <span className="block text-xs font-bold text-brand-700">{pt.login.roles[user.role]}</span>
            <strong className="text-navy-900">{locale === "bn" ? user.nameBn : user.nameEn}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={localePath(locale, "/training")}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-800"
          >
            <Icon name="graduation-cap" className="size-4" />
            {pt.tabs.trainingLink}
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-ink-300 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-paper"
          >
            <Icon name="log-out" className="size-3.5" />
            {pt.login.signOutBtn}
          </button>
        </div>
      </div>

      {/* Role Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-10 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-navy-900 text-gold-300"
                : "border border-ink-200 bg-white text-ink-700 hover:border-brand-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "passport" && (
        <GuardPassportPanel
          locale={locale}
          d={d}
          viewer={user}
          guards={state.guards}
          selectedGuardId={selectedGuardId}
          onSelectGuard={setSelectedGuardId}
          handlers={state.handlers}
          deployments={state.deployments}
        />
      )}

      {activeTab === "reviews" && activeGuard && (
        <ReviewsFeedbackPanel
          locale={locale}
          d={d}
          viewer={user}
          guard={activeGuard}
          reviews={state.reviews}
          onReload={loadState}
        />
      )}

      {activeTab === "handler" && (
        <HandlerOpsPanel
          locale={locale}
          d={d}
          handlers={state.handlers}
          sites={state.sites}
          guards={state.guards}
          inspections={state.inspections}
          onReload={loadState}
        />
      )}

      {activeTab === "client" && (
        <ClientFeedbackPanel
          locale={locale}
          d={d}
          deployments={state.deployments}
          guards={state.guards}
          onReload={loadState}
        />
      )}

      {activeTab === "admin" && (
        <AdminOpsPanel
          locale={locale}
          d={d}
          reviews={state.reviews}
          guards={state.guards}
          auditLogs={state.auditLogs}
          onReload={loadState}
        />
      )}
    </div>
  );
}
