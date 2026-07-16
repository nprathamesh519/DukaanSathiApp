import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMyShops } from "@/hooks/use-my-shops";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";

// Import Waiter components
import { WaiterTables } from "@/components/waiter/WaiterTables";
import { WaiterOrderScreen } from "@/components/waiter/WaiterOrderScreen";
import { KitchenView } from "@/components/waiter/KitchenView";

export const Route = createFileRoute("/_authenticated/waiter")({
  component: WaiterHome,
});

const ACTIVE_SHOP_KEY = "dukaansathi.activeShop";

function WaiterHome() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { data: memberships } = useMyShops();
  const [activeTab, setActiveTab] = useState<"tables" | "kitchen">("tables");
  const [selectedTable, setSelectedTable] = useState<any | null>(null);

  const shop = useMemo(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(ACTIVE_SHOP_KEY) : null;
    const asWaiter = (memberships ?? []).filter((m) => m.role === "waiter" && m.accepted_at);
    return asWaiter.find((m) => m.shop_id === saved)?.shop ?? asWaiter[0]?.shop ?? null;
  }, [memberships]);

  if (!shop) {
    return <div className="p-5 text-center text-muted-foreground">{t("generic.loading")}</div>;
  }

  const headerWidthClass = selectedTable ? "max-w-7xl" : "max-w-md";
  const mainWidthClass = selectedTable ? "max-w-7xl" : "max-w-md";

  return (
    <div className="min-h-screen bg-background pb-10">
      <header className={`mx-auto flex ${headerWidthClass} items-center justify-between px-5 pt-6`}>
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">
            {t("role.waiter")}
          </div>
          <div className="text-lg font-bold text-primary">{shop.shop_name}</div>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/" });
            }}
            className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
          >
            {t("cta.logout")}
          </button>
        </div>
      </header>

      <main className={`mx-auto ${mainWidthClass} px-5 pt-6`}>
        {selectedTable ? (
          <WaiterOrderScreen
            shopId={shop.id}
            table={selectedTable}
            onBack={() => setSelectedTable(null)}
          />
        ) : (
          <>
            {/* View Tab Selector */}
            <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
              <button
                onClick={() => setActiveTab("tables")}
                className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "tables"
                    ? "bg-card text-foreground shadow-sm font-bold"
                    : "text-muted-foreground"
                }`}
              >
                {t("waiter.myTables")}
              </button>
              <button
                onClick={() => setActiveTab("kitchen")}
                className={`h-10 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === "kitchen"
                    ? "bg-card text-foreground shadow-sm font-bold"
                    : "text-muted-foreground"
                }`}
              >
                Kitchen View
              </button>
            </div>

            {activeTab === "tables" ? (
              <WaiterTables shopId={shop.id} onSelectTable={setSelectedTable} />
            ) : (
              <KitchenView shopId={shop.id} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
