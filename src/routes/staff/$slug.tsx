import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";
import { toast, Toaster } from "sonner";
import { ClipboardList, CheckCircle, ShieldAlert, Sparkles } from "lucide-react";

// Import waiter components
import { WaiterTables } from "@/components/waiter/WaiterTables";
import { WaiterOrderScreen } from "@/components/waiter/WaiterOrderScreen";
import { KitchenView } from "@/components/waiter/KitchenView";

export const Route = createFileRoute("/staff/$slug")({
  ssr: false,
  component: StaffSlugPortal,
});

interface Shop {
  id: string;
  shop_name: string;
  public_menu_slug: string;
}

function StaffSlugPortal() {
  const { slug } = Route.useParams();
  const { t } = useI18n();
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);

  // Registration / Approval state
  const [phone, setPhone] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("dukaansathi.staff.phone") || "";
    }
    return "";
  });

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [status, setStatus] = useState<"unregistered" | "pending" | "approved">("unregistered");
  const [memberRecord, setMemberRecord] = useState<any>(null);

  // Waiter workspace state
  const [activeTab, setActiveTab] = useState<"tables" | "kitchen">("tables");
  const [selectedTable, setSelectedTable] = useState<any | null>(null);

  useEffect(() => {
    fetchShopAndStatus();
  }, [slug, phone]);

  async function fetchShopAndStatus() {
    setLoading(true);

    // 1. Fetch shop by slug
    const { data: shopData, error: shopErr } = await supabase
      .from("shops")
      .select("id, shop_name, public_menu_slug")
      .eq("public_menu_slug", slug)
      .maybeSingle();

    if (shopErr || !shopData) {
      toast.error("Shop not found!");
      setLoading(false);
      return;
    }
    setShop(shopData as Shop);

    // 2. Check registration status if phone exists
    if (phone) {
      const { data: membership, error: memErr } = await supabase
        .from("shop_members")
        .select("id, accepted_at, is_active, role, staff:staff(id, staff_name, phone)")
        .eq("shop_id", shopData.id)
        .eq("invited_phone", phone)
        .eq("role", "waiter")
        .maybeSingle();

      if (memErr) {
        console.error(memErr);
        setStatus("unregistered");
      } else if (membership) {
        setMemberRecord(membership);
        if (membership.accepted_at && membership.is_active) {
          setStatus("approved");
        } else {
          setStatus("pending");
        }
      } else {
        setStatus("unregistered");
      }
    } else {
      setStatus("unregistered");
    }
    setLoading(false);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !shop) return;

    // Normalizing phone number format (+91...)
    let normalizedPhone = phone.trim();
    if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;

    setLoading(true);

    // 1. Insert into staff table
    const { data: staffRow, error: staffErr } = await supabase
      .from("staff")
      .insert({
        shop_id: shop.id,
        staff_name: name.trim(),
        role: "Waiter",
        phone: normalizedPhone,
      })
      .select()
      .single();

    if (staffErr) {
      toast.error(staffErr.message);
      setLoading(false);
      return;
    }

    // 2. Insert into shop_members as pending (accepted_at = null, is_active = false)
    const { error: memErr } = await supabase.from("shop_members").insert({
      shop_id: shop.id,
      invited_phone: normalizedPhone,
      role: "waiter" as any,
      staff_id: staffRow.id,
      is_active: false,
      accepted_at: null,
    });

    if (memErr) {
      toast.error(memErr.message);
      setLoading(false);
      return;
    }

    // Save registration states in local storage
    localStorage.setItem("dukaansathi.staff.phone", normalizedPhone);
    setPhone(normalizedPhone);
    setStatus("pending");
    setLoading(false);
    toast.success("Registration request submitted to Owner!");
  }

  function handleReset() {
    localStorage.removeItem("dukaansathi.staff.phone");
    setPhone("");
    setName("");
    setAddress("");
    setStatus("unregistered");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground text-sm">
        {t("generic.loading")}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-10">
      <Toaster position="top-center" />
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-6">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">Staff Portal</div>
          <div className="text-lg font-bold text-primary">{shop?.shop_name}</div>
        </div>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-md px-5 pt-6">
        {status === "unregistered" && (
          <form
            onSubmit={handleRegister}
            className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-lg"
          >
            <div className="text-center space-y-1">
              <ClipboardList className="h-8 w-8 text-primary mx-auto" />
              <h2 className="text-lg font-bold text-foreground">Waiter Registration</h2>
              <p className="text-xs text-muted-foreground">
                Submit details for owner approval to access Waiter dashboard.
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ramesh Kumar"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Mobile Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                maxLength={10}
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Address / Notes</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Local address details"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl flex items-center justify-center gap-2 active:scale-98"
            >
              Request Portal Access
            </button>
          </form>
        )}

        {status === "pending" && (
          <div className="bg-card border border-border rounded-2xl p-6 text-center space-y-4 shadow-lg">
            <Sparkles className="h-10 w-10 text-amber-500 mx-auto animate-pulse" />
            <h2 className="text-lg font-bold text-foreground">Approval Pending</h2>
            <p className="text-xs text-muted-foreground px-4">
              Your details have been submitted. Once the owner approves your waiter profile, this
              page will unlock.
            </p>
            <div className="text-xs font-bold text-muted-foreground py-2 border-y border-border">
              Phone: {phone}
            </div>
            <button
              onClick={handleReset}
              className="text-xs text-rose-600 underline font-semibold active:scale-95"
            >
              Cancel / Register another phone
            </button>
          </div>
        )}

        {status === "approved" && shop && (
          <div className="space-y-4">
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
          </div>
        )}
      </main>
    </div>
  );
}
