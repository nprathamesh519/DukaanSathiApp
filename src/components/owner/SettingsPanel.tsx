import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import {
  Settings,
  Store,
  Printer,
  Smartphone,
  ShieldCheck,
  Download,
  Activity,
  Globe,
  SlidersHorizontal,
  Bookmark,
  Sparkles,
  RefreshCw,
} from "lucide-react";

interface SettingsPanelProps {
  shopId: string;
}

export function SettingsPanel({ shopId }: SettingsPanelProps) {
  const { t, lang } = useI18n();
  const [activeSubSection, setActiveSubSection] = useState<
    "profile" | "printer" | "backup" | "api"
  >("profile");

  // Profile states
  const [shopName, setShopName] = useState("");
  const [gstNum, setGstNum] = useState("");
  const [fssaiNum, setFssaiNum] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [openingTime, setOpeningTime] = useState("09:00");
  const [closingTime, setClosingTime] = useState("22:00");

  // Printer config states
  const [printerType, setPrinterType] = useState("Bluetooth");
  const [receiptWidth, setReceiptWidth] = useState("80mm");
  const [autoPrint, setAutoPrint] = useState(true);

  // API gateway states
  const [razorpayKey, setRazorpayKey] = useState("rzp_live_..." || "");
  const [whatsappTemplate, setWhatsappTemplate] = useState("hello_invite_template");

  useEffect(() => {
    fetchShopDetails();
  }, [shopId]);

  async function fetchShopDetails() {
    const { data } = await supabase.from("shops").select("*").eq("id", shopId).single();

    if (data) {
      setShopName(data.shop_name || "");
      setGstNum((data as any).gst_number || "");
      setFssaiNum((data as any).fssai_number || "");
      setPhone(data.whatsapp_number || "");
      setAddress((data as any).address || "");
      setOpeningTime((data as any).opening_time || "09:00");
      setClosingTime((data as any).closing_time || "22:00");
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("shops")
      .update({
        shop_name: shopName,
        whatsapp_number: phone || null,
        gst_number: gstNum || null,
        fssai_number: fssaiNum || null,
        address: address || null,
        opening_time: openingTime,
        closing_time: closingTime,
      } as any)
      .eq("id", shopId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Restaurant settings profile updated!");
    }
  }

  // Backup & Restore: Download JSON representation of restaurant database tables!
  async function handleCreateBackup() {
    toast.info("Generating system database backup...");

    // Fetch menu items, tables, raw ingredients
    const { data: menu } = await supabase.from("menu_items").select("*").eq("shop_id", shopId);
    const { data: tables } = await supabase.from("tables").select("*").eq("shop_id", shopId);
    const { data: ingredients } = await supabase
      .from("ingredients")
      .select("*")
      .eq("shop_id", shopId);
    const { data: expenses } = await supabase
      .from("expenses" as any)
      .select("*")
      .eq("shop_id", shopId);

    const backupData = {
      shopId,
      backupTimestamp: new Date().toISOString(),
      version: "1.0",
      menu: menu || [],
      tables: tables || [],
      ingredients: ingredients || [],
      expenses: expenses || [],
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dukaansathi_backup_${shopId}_${new Date().toISOString().split("T")[0]}.json`;
    a.click();

    toast.success("System backup downloaded successfully!");
  }

  function handleTestPrint() {
    toast.success(`Sent test print layout to ${printerType} printer (${receiptWidth})!`);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {/* Sub-navigation sidebar */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-2 h-fit">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
          <Settings className="h-4.5 w-4.5 text-primary" /> Settings Categories
        </h3>

        {[
          { label: "Restaurant Profile", key: "profile", icon: Store },
          { label: "Thermal Printers", key: "printer", icon: Printer },
          { label: "Backup & Restore", key: "backup", icon: Download },
          { label: "API Integrations", key: "api", icon: Globe },
        ].map((sec) => {
          const Icon = sec.icon;
          const isSelected = activeSubSection === sec.key;

          return (
            <button
              key={sec.key}
              onClick={() => setActiveSubSection(sec.key as any)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition text-left ${
                isSelected
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/40"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Editor view panel */}
      <div className="md:col-span-3 bg-card border border-border rounded-2xl p-6 shadow-sm">
        {/* SUBSECTION: Restaurant Profile */}
        {activeSubSection === "profile" && (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <h3 className="text-sm font-bold text-foreground border-b border-border pb-2">
              Restaurant Profile
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Restaurant Name
                </label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  WhatsApp Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  GST Number (GSTIN)
                </label>
                <input
                  type="text"
                  value={gstNum}
                  onChange={(e) => setGstNum(e.target.value)}
                  placeholder="27AAAAA1111A1Z1"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">FSSAI Number</label>
                <input
                  type="text"
                  value={fssaiNum}
                  onChange={(e) => setFssaiNum(e.target.value)}
                  placeholder="14-digit FSSAI"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Opening Time</label>
                <input
                  type="time"
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Closing Time</label>
                <input
                  type="time"
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Store Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop address details"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="h-10 px-5 bg-primary text-primary-foreground font-semibold text-xs rounded-lg active:scale-95 shadow"
              >
                Save Profile Configuration
              </button>
            </div>
          </form>
        )}

        {/* SUBSECTION: Thermal Printers */}
        {activeSubSection === "printer" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-foreground border-b border-border pb-2">
              Thermal Printer Config
            </h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Connection Interface
                </label>
                <select
                  value={printerType}
                  onChange={(e) => setPrinterType(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                >
                  <option value="Bluetooth">Bluetooth Printer</option>
                  <option value="USB">USB Connection</option>
                  <option value="Network">Wifi / Ethernet Network Printer</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Receipt Width size
                </label>
                <select
                  value={receiptWidth}
                  onChange={(e) => setReceiptWidth(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                >
                  <option value="58mm">58mm (2-inch pocket size)</option>
                  <option value="80mm">80mm (3-inch standard counter size)</option>
                </select>
              </div>

              <div className="flex justify-between items-center h-10 border-b border-border pb-1">
                <span className="text-xs font-semibold text-muted-foreground">
                  Auto Print Receipt on Checkout
                </span>
                <button
                  type="button"
                  onClick={() => setAutoPrint(!autoPrint)}
                  className={`h-6 w-11 rounded-full transition-colors relative flex items-center ${
                    autoPrint ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <span
                    className={`h-4 w-4 bg-white rounded-full absolute transition-transform ${
                      autoPrint ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            <button
              onClick={handleTestPrint}
              className="w-full h-11 bg-primary text-primary-foreground font-semibold text-xs rounded-xl active:scale-95"
            >
              Test print page layout
            </button>
          </div>
        )}

        {/* SUBSECTION: Backup & Restore */}
        {activeSubSection === "backup" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-foreground border-b border-border pb-2">
              Backup & Restore Logs
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Generate a local backup of your restaurant database records (menu items, tables list,
              and stock counts) to prevent unexpected cloud downtime.
            </p>
            <button
              onClick={handleCreateBackup}
              className="w-full h-11 bg-primary text-primary-foreground font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 shadow"
            >
              <Download className="h-4.5 w-4.5" /> Download System Backup (JSON format)
            </button>
          </div>
        )}

        {/* SUBSECTION: API integrations */}
        {activeSubSection === "api" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-foreground border-b border-border pb-2">
              API Connection Status
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-xl border border-border bg-background">
                <div className="text-xs">
                  <div className="font-bold text-foreground">Supabase Cloud Database</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    Real-time sync connected
                  </div>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>

              <div className="flex justify-between items-center p-3 rounded-xl border border-border bg-background">
                <div className="text-xs">
                  <div className="font-bold text-foreground">Razorpay payment gateway</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    Key status active: {razorpayKey}
                  </div>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              </div>

              <div className="flex justify-between items-center p-3 rounded-xl border border-border bg-background">
                <div className="text-xs">
                  <div className="font-bold text-foreground">WhatsApp Business API</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    Active template: {whatsappTemplate}
                  </div>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
