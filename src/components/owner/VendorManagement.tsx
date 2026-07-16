import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import { Truck, Plus, ArrowUpRight, ArrowDownLeft, Search } from "lucide-react";

interface VendorManagementProps {
  shopId: string;
}

export function VendorManagement({ shopId }: VendorManagementProps) {
  const { t } = useI18n();
  const [vendors, setVendors] = useState<any[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<any | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [txType, setTxType] = useState<string>("purchase");
  const [txAmount, setTxAmount] = useState("");
  const [txNote, setTxNote] = useState("");
  const [newVendorName, setNewVendorName] = useState("");
  const [newVendorType, setNewVendorType] = useState("");
  const [newVendorPhone, setNewVendorPhone] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [vendorPaidAmounts, setVendorPaidAmounts] = useState<Record<string, number>>({});
  const [vendorStats, setVendorStats] = useState({
    totalPaidThisMonth: 0,
  });

  useEffect(() => {
    fetchVendors();
  }, [shopId]);

  useEffect(() => {
    if (vendors.length > 0) {
      fetchVendorStats();
    }
  }, [vendors]);

  async function fetchVendorStats() {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data: payments } = await supabase
      .from("vendor_transactions")
      .select("vendor_id, amount")
      .eq("type", "payment")
      .gte("transaction_date", startOfMonth.toISOString())
      .in(
        "vendor_id",
        vendors.map((v) => v.id),
      );

    const paidAmounts: Record<string, number> = {};
    let totalPaidThisMonth = 0;

    if (payments) {
      payments.forEach((p) => {
        paidAmounts[p.vendor_id] = (paidAmounts[p.vendor_id] || 0) + p.amount;
        totalPaidThisMonth += p.amount;
      });
    }

    setVendorPaidAmounts(paidAmounts);
    setVendorStats({ totalPaidThisMonth });
  }

  async function fetchVendors() {
    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("shop_id", shopId)
      .order("vendor_name", { ascending: true });

    if (error) console.error(error);
    else setVendors(data || []);
  }

  async function handleSelectVendor(vendor: any) {
    setSelectedVendor(vendor);
    // Fetch transaction history
    const { data, error } = await supabase
      .from("vendor_transactions")
      .select("*")
      .eq("vendor_id", vendor.id)
      .order("transaction_date", { ascending: false });

    if (error) console.error(error);
    else setTransactions(data || []);
  }

  async function handleAddVendor(e: React.FormEvent) {
    e.preventDefault();
    if (!newVendorName.trim()) return;

    const { error } = await supabase.from("vendors").insert({
      shop_id: shopId,
      vendor_name: newVendorName.trim(),
      vendor_type: newVendorType.trim() || null,
      phone: newVendorPhone.trim() || null,
      total_outstanding: 0,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Vendor added!");
      setNewVendorName("");
      setNewVendorType("");
      setNewVendorPhone("");
      setShowAddForm(false);
      fetchVendors();
    }
  }

  async function handleLogTransaction(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(txAmount);
    if (!selectedVendor || isNaN(amt) || amt <= 0) return;

    const { error: txErr } = await supabase.from("vendor_transactions").insert({
      vendor_id: selectedVendor.id,
      type: txType,
      amount: amt,
      note: txNote.trim() || null,
    });

    if (txErr) {
      toast.error(txErr.message);
      return;
    }

    // Update outstanding balance
    // Purchase increases outstanding balance, Payment decreases outstanding balance
    const diff = txType === "purchase" ? amt : -amt;
    const nextOutstanding = Math.max(0, Number(selectedVendor.total_outstanding) + diff);
    const { error: vendorErr } = await supabase
      .from("vendors")
      .update({ total_outstanding: nextOutstanding })
      .eq("id", selectedVendor.id);

    if (vendorErr) {
      toast.error(vendorErr.message);
    } else {
      toast.success("Transaction recorded!");
      setTxAmount("");
      setTxNote("");
      // Refresh selected vendor
      handleSelectVendor({ ...selectedVendor, total_outstanding: nextOutstanding });
      fetchVendors();
    }
  }

  const totalOutstanding = vendors.reduce((sum, v) => sum + Number(v.total_outstanding || 0), 0);
  const activeVendors = vendors.filter((v) => Number(v.total_outstanding || 0) > 0).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">{t("owner.vendors")}</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg"
        >
          <Plus className="h-4 w-4" /> Add Vendor
        </button>
      </div>

      {/* Vendor Dashboard KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border p-3 rounded-xl shadow-sm">
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Total Suppliers
          </div>
          <div className="font-extrabold text-foreground">{vendors.length}</div>
        </div>
        <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 shadow-sm">
          <div className="text-[10px] uppercase font-bold text-emerald-700">Paid (This Month)</div>
          <div className="font-extrabold text-emerald-600">
            {formatINR(vendorStats.totalPaidThisMonth)}
          </div>
        </div>
        <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 shadow-sm">
          <div className="text-[10px] uppercase font-bold text-rose-700">Total Unpaid Owed</div>
          <div className="font-extrabold text-rose-600">{formatINR(totalOutstanding)}</div>
        </div>
        <div className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 shadow-sm">
          <div className="text-[10px] uppercase font-bold text-amber-700">Accounts Due</div>
          <div className="font-extrabold text-amber-600">{activeVendors} Vendors</div>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddVendor}
          className="bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm"
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Vendor Name</label>
              <input
                type="text"
                value={newVendorName}
                onChange={(e) => setNewVendorName(e.target.value)}
                placeholder="e.g. Laxmi Kirana Store"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Vendor Type / Category
              </label>
              <input
                type="text"
                value={newVendorType}
                onChange={(e) => setNewVendorType(e.target.value)}
                placeholder="e.g. Groceries / Vegetables"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Phone Number</label>
            <input
              type="tel"
              value={newVendorPhone}
              onChange={(e) => setNewVendorPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              maxLength={10}
            />
          </div>
          <button
            type="submit"
            className="h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95"
          >
            Save Vendor
          </button>
        </form>
      )}

      {/* Search and Grid of vendors */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Suppliers & Ledgers
          </h3>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search vendors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-primary transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {vendors
            .filter((v) => v.vendor_name.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((v) => {
              const paidThisMonth = vendorPaidAmounts[v.id] || 0;
              const outstanding = v.total_outstanding || 0;
              return (
                <button
                  key={v.id}
                  onClick={() => handleSelectVendor(v)}
                  className="flex items-center justify-between p-4 rounded-xl border border-border bg-card shadow-sm text-left active:scale-98 transition hover:border-primary/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
                      <Truck className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-foreground">{v.vendor_name}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {v.vendor_type || "Merchant"}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {outstanding === 0 ? (
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded uppercase">
                          All Clear
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground">
                          Paid: {formatINR(paidThisMonth)}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-rose-600">
                          Unpaid: {formatINR(outstanding)}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-600">
                          Paid: {formatINR(paidThisMonth)}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
        </div>
      </div>

      {/* Details Sidepanel */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <div>
                <h3 className="text-lg font-bold text-foreground">{selectedVendor.vendor_name}</h3>
                <span className="text-xs text-muted-foreground">Vendor Account</span>
              </div>
              <button
                onClick={() => setSelectedVendor(null)}
                className="p-2 text-muted-foreground hover:bg-muted rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 flex justify-between items-center">
              <div className="text-sm font-semibold text-muted-foreground">Amount Owed:</div>
              <div className="text-2xl font-bold text-rose-600">
                {formatINR(selectedVendor.total_outstanding)}
              </div>
            </div>

            {/* Record Transaction Form */}
            <form
              onSubmit={handleLogTransaction}
              className="mt-6 space-y-4 bg-muted/10 p-4 rounded-xl border border-border"
            >
              <h4 className="text-xs font-bold uppercase text-muted-foreground">
                Record Supply / Payment
              </h4>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTxType("purchase")}
                  className={`flex-1 h-9 rounded-lg text-xs font-semibold border ${
                    txType === "purchase"
                      ? "bg-rose-500/15 text-rose-600 border-rose-500/30"
                      : "bg-background text-muted-foreground border-border hover:bg-muted"
                  }`}
                >
                  Log Raw Material Purchase
                </button>
                <button
                  type="button"
                  onClick={() => setTxType("payment")}
                  className={`flex-1 h-9 rounded-lg text-xs font-semibold border ${
                    txType === "payment"
                      ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/30"
                      : "bg-background text-muted-foreground border-border hover:bg-muted"
                  }`}
                >
                  Log Payment Done
                </button>
              </div>

              <div className="space-y-2">
                <input
                  type="number"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="Amount (₹)"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  required
                />
                <input
                  type="text"
                  value={txNote}
                  onChange={(e) => setTxNote(e.target.value)}
                  placeholder="Note / Bill No. (optional)"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="w-full h-10 bg-primary text-primary-foreground text-xs font-semibold rounded-lg active:scale-95"
                >
                  Record Transaction
                </button>
              </div>
            </form>

            {/* Transactions History */}
            <div className="mt-6 flex-1 flex flex-col min-h-0">
              <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3">
                Transactions History
              </h4>
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {transactions.length === 0 ? (
                  <div className="text-center py-8 px-4 rounded-xl border border-dashed border-border">
                    <p className="text-sm text-muted-foreground font-medium">
                      No transactions logged yet.
                    </p>
                  </div>
                ) : (
                  transactions.map((tx) => {
                    const isPurchase = tx.type === "purchase";
                    const dateObj = new Date(tx.transaction_date);
                    const dateStr = dateObj.toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                    const timeStr = dateObj.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <div
                        key={tx.id}
                        className="flex justify-between items-center p-3 rounded-xl border border-border bg-card shadow-sm hover:border-primary/30 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center font-bold ${isPurchase ? "bg-rose-500/10 text-rose-600" : "bg-emerald-500/10 text-emerald-600"}`}
                          >
                            {isPurchase ? (
                              <ArrowUpRight className="h-4 w-4" />
                            ) : (
                              <ArrowDownLeft className="h-4 w-4" />
                            )}
                          </div>
                          <div>
                            <div className="font-extrabold text-foreground text-sm">
                              {formatINR(tx.amount)}
                            </div>
                            <div className="text-[10px] text-muted-foreground font-semibold mt-0.5">
                              {isPurchase ? "Raw Material Purchase" : "Payment Done"}{" "}
                              {tx.note && `• ${tx.note}`}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-bold text-foreground">{dateStr}</div>
                          <div className="text-[10px] text-muted-foreground font-semibold mt-0.5">
                            {timeStr}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
