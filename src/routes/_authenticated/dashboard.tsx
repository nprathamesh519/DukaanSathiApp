import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMyShops, type Membership } from "@/hooks/use-my-shops";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";
import { Toaster, toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: AppEntry,
});

const ACTIVE_SHOP_KEY = "dukaansathi.activeShop";

function AppEntry() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { data: memberships, isLoading, refetch } = useMyShops();
  const [selectedShopId, setSelectedShopId] = useState<string | null>(null);

  const accepted = useMemo(() => (memberships ?? []).filter((m) => m.accepted_at), [memberships]);
  const pending = useMemo(() => (memberships ?? []).filter((m) => !m.accepted_at), [memberships]);

  useEffect(() => {
    if (isLoading || !memberships) return;

    // Auto-route logic
    if (accepted.length === 0 && pending.length === 0) {
      navigate({ to: "/onboarding" });
      return;
    }

    if (accepted.length === 1) {
      routeIntoShop(accepted[0], navigate);
      return;
    }

    // Multiple accepted memberships — need a picker
    const saved = typeof window !== "undefined" ? localStorage.getItem(ACTIVE_SHOP_KEY) : null;
    const match = accepted.find((m) => m.shop_id === saved);
    if (match) {
      routeIntoShop(match, navigate);
      return;
    }
    setSelectedShopId(accepted[0]?.shop_id ?? null);
  }, [isLoading, memberships, accepted, pending, navigate]);

  async function acceptInvite(m: Membership) {
    const { error } = await supabase
      .from("shop_members")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", m.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("✓");
    refetch();
  }

  async function declineInvite(m: Membership) {
    await supabase.from("shop_members").update({ is_active: false }).eq("id", m.id);
    refetch();
  }

  if (isLoading) {
    return <FullPageStatus>{t("generic.loading")}</FullPageStatus>;
  }

  // Show pending invites + shop switcher UI
  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" />
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-6">
        <div className="text-lg font-bold text-primary">{t("app.name")}</div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <button
            className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/" });
            }}
          >
            {t("cta.logout")}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-6 px-5 pb-10 pt-8">
        {pending.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {t("invite.pending")}
            </h2>
            <ul className="space-y-3">
              {pending.map((m) => (
                <li key={m.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="font-semibold text-card-foreground">{m.shop?.shop_name}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {m.role === "waiter" ? t("role.waiter") : t("role.owner")}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => acceptInvite(m)}
                      className="h-10 flex-1 rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
                    >
                      {t("invite.accept")}
                    </button>
                    <button
                      onClick={() => declineInvite(m)}
                      className="h-10 flex-1 rounded-lg border border-border text-sm text-foreground"
                    >
                      {t("invite.decline")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {accepted.length > 1 && (
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Choose a shop
            </h2>
            <ul className="space-y-2">
              {accepted.map((m) => (
                <li key={m.id}>
                  <button
                    onClick={() => routeIntoShop(m, navigate)}
                    className={
                      "flex w-full items-center justify-between rounded-xl border p-4 text-left " +
                      (selectedShopId === m.shop_id
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card")
                    }
                  >
                    <div>
                      <div className="font-semibold text-card-foreground">{m.shop?.shop_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {m.role === "owner" ? t("role.owner") : t("role.waiter")}
                      </div>
                    </div>
                    <span className="text-muted-foreground">›</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}

function routeIntoShop(m: Membership, navigate: ReturnType<typeof useNavigate>) {
  try {
    localStorage.setItem(ACTIVE_SHOP_KEY, m.shop_id);
  } catch {
    /* ignore */
  }
  if (m.role === "owner") {
    navigate({ to: "/owner" });
  } else {
    navigate({ to: "/waiter" });
  }
}

function FullPageStatus({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
      {children}
    </div>
  );
}
