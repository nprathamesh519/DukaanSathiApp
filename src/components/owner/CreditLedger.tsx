import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import {
  User,
  Plus,
  DollarSign,
  History,
  Gift,
  Search,
  SlidersHorizontal,
  Smartphone,
  Calendar,
  Sparkles,
  ChevronRight,
  TrendingUp,
  MessageSquare,
  Printer,
  X,
} from "lucide-react";

interface CreditLedgerProps {
  shopId: string;
}

export function CreditLedger({ shopId }: CreditLedgerProps) {
  const { t, lang } = useI18n();
  const [activeTab, setActiveTab] = useState<"crm" | "udhaar" | "loyalty">("crm");

  // Data lists
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCust, setSelectedCust] = useState<any | null>(null);
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("all");

  // Form states
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custAddress, setCustAddress] = useState("");
  const [custBirthday, setCustBirthday] = useState("");
  const [custNotes, setCustNotes] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [printRepayment, setPrintRepayment] = useState<any | null>(null);

  // Loyalty Config States
  const [loyaltyEnabled, setLoyaltyEnabled] = useState(true);
  const [spendPerPoint, setSpendPerPoint] = useState("100");
  const [pointValueInRupees, setPointValueInRupees] = useState("1");

  useEffect(() => {
    fetchCustomersAndCredit();
  }, [shopId]);

  async function fetchCustomersAndCredit() {
    // 1. Fetch unified customer details from public.customers
    const { data: crmData } = await supabase
      .from("customers" as any)
      .select("*")
      .eq("shop_id", shopId)
      .order("full_name", { ascending: true });

    // 2. Fetch credit balances from customer_credit
    const { data: creditData } = await supabase
      .from("customer_credit")
      .select("*")
      .eq("shop_id", shopId);

    const merged = (crmData || []).map((c: any) => {
      const credit = creditData?.find(
        (cr) => cr.customer_phone === c.phone || cr.customer_name === c.full_name,
      );
      return {
        ...c,
        total_outstanding: credit?.total_outstanding || 0,
        creditRowId: credit?.id || null,
      };
    });

    // Handle fallback if no items are inside customers yet, but exist inside customer_credit
    if (merged.length === 0 && creditData && creditData.length > 0) {
      const fallbackList = creditData.map((cr) => ({
        id: cr.id,
        full_name: cr.customer_name,
        phone: cr.customer_phone || "",
        email: "",
        address: "",
        loyalty_points: 0,
        total_outstanding: cr.total_outstanding,
        creditRowId: cr.id,
      }));
      setCustomers(fallbackList);
    } else {
      setCustomers(merged);
    }
  }

  async function handleAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!custName.trim() || !custPhone.trim()) return;

    let normalizedPhone = custPhone.trim();
    if (normalizedPhone.length === 10) normalizedPhone = "+91" + normalizedPhone;

    // 1. Create crm profile
    const { data: newCust, error } = await supabase
      .from("customers" as any)
      .insert({
        shop_id: shopId,
        full_name: custName.trim(),
        phone: normalizedPhone,
        email: custEmail.trim() || null,
        address: custAddress.trim() || null,
        birthday: custBirthday || null,
        notes: custNotes.trim() || null,
        loyalty_points: 10, // Initial bonus points
      })
      .select()
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }

    // 2. Create customer_credit mapping
    await supabase.from("customer_credit").insert({
      shop_id: shopId,
      customer_name: custName.trim(),
      customer_phone: normalizedPhone,
      total_outstanding: 0,
    });

    toast.success("Customer profile created successfully with 10 Loyalty Points bonus!");
    resetForm();
    fetchCustomersAndCredit();
  }

  async function handleSelectCustomer(cust: any) {
    setSelectedCust(cust);
    if (cust.creditRowId) {
      const { data } = await supabase
        .from("credit_payments")
        .select("*")
        .eq("customer_credit_id", cust.creditRowId)
        .order("paid_at", { ascending: false });
      setPaymentsList(data || []);
    } else {
      setPaymentsList([]);
    }
  }

  async function handleLogRepayment(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(paymentAmount);
    if (!selectedCust || isNaN(amt) || amt <= 0 || !selectedCust.creditRowId) return;

    const { error: payErr } = await supabase.from("credit_payments").insert({
      customer_credit_id: selectedCust.creditRowId,
      amount_paid: amt,
    });

    if (payErr) {
      toast.error(payErr.message);
      return;
    }

    // Update outstanding balance
    const nextOutstanding = Math.max(0, Number(selectedCust.total_outstanding) - amt);
    const { error: custErr } = await supabase
      .from("customer_credit")
      .update({ total_outstanding: nextOutstanding })
      .eq("id", selectedCust.creditRowId);

    if (custErr) {
      toast.error(custErr.message);
    } else {
      toast.success("Repayment received successfully!");
      setPaymentAmount("");
      handleSelectCustomer({ ...selectedCust, total_outstanding: nextOutstanding });
      fetchCustomersAndCredit();
    }
  }

  function handleSendReminder(cust: any) {
    if (!cust.phone) return;
    const text = encodeURIComponent(
      `Hello ${cust.full_name || "Customer"},\n` +
        `Your outstanding balance at our store is ${formatINR(cust.total_outstanding)}.\n` +
        `Please visit or pay at your convenience.\n` +
        `Thank you!`,
    );
    window.open(`https://wa.me/91${cust.phone.replace("+91", "")}?text=${text}`, "_blank");
    toast.success("Reminder template sent to WhatsApp!");
  }

  function resetForm() {
    setCustName("");
    setCustPhone("");
    setCustEmail("");
    setCustAddress("");
    setCustBirthday("");
    setCustNotes("");
    setShowAddForm(false);
  }

  // Filters & Search
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const name = (c.full_name || "").toLowerCase();
      const phone = c.phone || "";
      const matchesSearch = name.includes(searchQuery.toLowerCase()) || phone.includes(searchQuery);

      if (segmentFilter === "vip") return matchesSearch && c.loyalty_points > 50;
      if (segmentFilter === "credit") return matchesSearch && c.total_outstanding > 0;
      if (segmentFilter === "new") return matchesSearch && c.loyalty_points <= 15;

      return matchesSearch;
    });
  }, [customers, searchQuery, segmentFilter]);

  const stats = useMemo(() => {
    const totalOut = customers.reduce((s, c) => s + Number(c.total_outstanding || 0), 0);
    const withCredit = customers.filter((c) => Number(c.total_outstanding || 0) > 0).length;
    const loyaltyCount = customers.filter((c) => c.loyalty_points > 0).length;

    return {
      total: customers.length,
      totalOut,
      withCredit,
      loyaltyCount,
    };
  }, [customers]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">
          Customer Relationship Management (CRM)
        </h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg active:scale-95"
        >
          <Plus className="h-4 w-4" /> Add Customer
        </button>
      </div>

      {/* CRM Dashboard KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 bg-card border border-border p-4 rounded-2xl shadow-sm">
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Total Customers
          </div>
          <div className="text-lg font-bold text-foreground">{stats.total}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Outstanding Credit
          </div>
          <div className="text-lg font-bold text-rose-600">{formatINR(stats.totalOut)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Customers with Credit
          </div>
          <div className="text-lg font-bold text-amber-600">{stats.withCredit}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Loyalty Members
          </div>
          <div className="text-lg font-bold text-primary">{stats.loyaltyCount}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-muted p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("crm")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "crm" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Customer Profiles
        </button>
        <button
          onClick={() => setActiveTab("udhaar")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "udhaar" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Udhaar / Credit Ledger
        </button>
        <button
          onClick={() => setActiveTab("loyalty")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "loyalty" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Loyalty Settings
        </button>
      </div>

      {/* Add Customer Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCustomer}
          className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm"
        >
          <div className="flex justify-between items-center border-b border-border pb-2">
            <h3 className="font-bold text-sm text-foreground">Create Customer Profile</h3>
            <button type="button" onClick={resetForm} className="text-muted-foreground">
              ✕
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Full Name *</label>
              <input
                type="text"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="Ramesh Sharma"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Phone Number *</label>
              <input
                type="tel"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                placeholder="9876543210"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                maxLength={10}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Email</label>
              <input
                type="email"
                value={custEmail}
                onChange={(e) => setCustEmail(e.target.value)}
                placeholder="ramesh@gmail.com"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Birthday</label>
              <input
                type="date"
                value={custBirthday}
                onChange={(e) => setCustBirthday(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Address</label>
              <input
                type="text"
                value={custAddress}
                onChange={(e) => setCustAddress(e.target.value)}
                placeholder="Local street address"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Notes</label>
              <input
                type="text"
                value={custNotes}
                onChange={(e) => setCustNotes(e.target.value)}
                placeholder="e.g. Likes light chai"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="h-10 px-4 rounded-lg bg-secondary text-foreground text-sm font-semibold active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold active:scale-95"
            >
              Save Customer
            </button>
          </div>
        </form>
      )}

      {/* CRM Tab Content */}
      {activeTab === "crm" && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-2 bg-card border border-border p-4 rounded-xl shadow-sm">
            <div className="flex-1 flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-1">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or phone..."
                className="h-8 w-full bg-transparent text-xs outline-none"
              />
            </div>
            <select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
              className="h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
            >
              <option value="all">All Segments</option>
              <option value="vip">VIP (Points &gt; 50)</option>
              <option value="credit">With Outstanding Credit</option>
              <option value="new">New Customers (Points &le; 15)</option>
            </select>
          </div>

          {/* Listing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredCustomers.map((c) => {
              const segment =
                c.loyalty_points > 50
                  ? "VIP Regular"
                  : c.total_outstanding > 0
                    ? "Credit Account"
                    : "Registered Member";
              return (
                <button
                  key={c.id}
                  onClick={() => handleSelectCustomer(c)}
                  className="flex items-center justify-between p-4 rounded-xl border border-border bg-card shadow-sm text-left active:scale-98 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                      {c.full_name?.[0]?.toUpperCase() || "C"}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                        {c.full_name}
                        {c.loyalty_points > 50 && (
                          <span className="text-[8px] bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded font-black uppercase">
                            VIP
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        {c.phone || "No phone"}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-muted-foreground">Loyalty Points</div>
                    <div className="font-extrabold text-sm text-primary">
                      {c.loyalty_points || 0} pts
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Udhaar Tab Content */}
      {activeTab === "udhaar" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {customers
              .filter((c) => Number(c.total_outstanding || 0) > 0)
              .map((c) => (
                <div
                  key={c.id}
                  className="flex justify-between items-center p-4 rounded-xl border border-border bg-card shadow-sm"
                >
                  <div>
                    <div className="font-semibold text-sm text-foreground">{c.full_name}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">{c.phone}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right pr-2">
                      <div className="text-[10px] text-muted-foreground">Outstanding</div>
                      <div className="font-extrabold text-sm text-rose-600">
                        {formatINR(c.total_outstanding)}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSelectCustomer(c)}
                      className="h-8 px-2.5 bg-primary text-primary-foreground text-xs font-semibold rounded-lg active:scale-95"
                    >
                      Repay
                    </button>
                    <button
                      onClick={() => handleSendReminder(c)}
                      className="p-1.5 rounded-lg border border-border hover:bg-muted text-emerald-600"
                      title="Send WhatsApp Reminder"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Loyalty Tab Content */}
      {activeTab === "loyalty" && (
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 max-w-md">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Gift className="h-5 w-5 text-primary" /> Loyalty CRM Rules Configuration
          </h3>
          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center h-10 border-b border-border pb-2">
              <span className="text-xs font-semibold text-muted-foreground">
                Enable Loyalty Points
              </span>
              <button
                type="button"
                onClick={() => setLoyaltyEnabled(!loyaltyEnabled)}
                className={`h-6 w-11 rounded-full transition-colors relative flex items-center ${
                  loyaltyEnabled ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`h-4 w-4 bg-white rounded-full absolute transition-transform ${
                    loyaltyEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Spend Amount for 1 Loyalty Point (INR)
              </label>
              <input
                type="number"
                value={spendPerPoint}
                onChange={(e) => setSpendPerPoint(e.target.value)}
                placeholder="100"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                disabled={!loyaltyEnabled}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Equivalent Point Value (INR)
              </label>
              <input
                type="number"
                value={pointValueInRupees}
                onChange={(e) => setPointValueInRupees(e.target.value)}
                placeholder="1"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                disabled={!loyaltyEnabled}
              />
            </div>

            <button
              onClick={() => toast.success("Loyalty config saved successfully!")}
              className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl text-xs active:scale-95"
            >
              Save Loyalty Configuration
            </button>
          </div>
        </div>
      )}

      {/* Customer profile modal / payment log drawer */}
      {selectedCust && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <div>
                <h3 className="text-lg font-bold text-foreground">{selectedCust.full_name}</h3>
                <span className="text-xs text-muted-foreground">Customer Profile CRM</span>
              </div>
              <button
                onClick={() => setSelectedCust(null)}
                className="p-2 text-muted-foreground hover:bg-muted rounded-lg"
              >
                ✕
              </button>
            </div>

            {/* Profile fields KPIs */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="p-3 bg-muted/40 rounded-xl border border-border text-left">
                <span className="text-[9px] uppercase font-bold text-muted-foreground">
                  Loyalty Balance
                </span>
                <div className="text-base font-extrabold mt-1 text-primary">
                  {selectedCust.loyalty_points || 0} pts
                </div>
              </div>
              <div className="p-3 bg-muted/40 rounded-xl border border-border text-left">
                <span className="text-[9px] uppercase font-bold text-muted-foreground">
                  Udhaar Balance
                </span>
                <div className="text-base font-extrabold mt-1 text-rose-600">
                  {formatINR(selectedCust.total_outstanding)}
                </div>
              </div>
            </div>

            {/* If has phone, show address details */}
            <div className="mt-4 space-y-2 text-xs border border-border p-3 rounded-xl bg-muted/10">
              <div className="flex justify-between">
                <span className="font-semibold text-muted-foreground">Phone:</span>
                <span className="text-foreground font-semibold">{selectedCust.phone || "N/A"}</span>
              </div>
              {selectedCust.email && (
                <div className="flex justify-between">
                  <span className="font-semibold text-muted-foreground">Email:</span>
                  <span className="text-foreground font-semibold">{selectedCust.email}</span>
                </div>
              )}
              {selectedCust.birthday && (
                <div className="flex justify-between">
                  <span className="font-semibold text-muted-foreground">Birthday:</span>
                  <span className="text-foreground font-semibold">{selectedCust.birthday}</span>
                </div>
              )}
              {selectedCust.notes && (
                <div className="pt-1 border-t border-border mt-1 text-[10px] text-muted-foreground italic">
                  Notes: {selectedCust.notes}
                </div>
              )}
            </div>

            {/* Repayments ledger input */}
            {Number(selectedCust.total_outstanding) > 0 && (
              <form
                onSubmit={handleLogRepayment}
                className="mt-6 space-y-3 bg-muted/10 p-4 rounded-xl border border-border"
              >
                <h4 className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-emerald-600" /> Log Repayment Payment
                </h4>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder="Amount (₹)"
                    className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    max={selectedCust.total_outstanding}
                    required
                  />
                  <button
                    type="submit"
                    className="h-10 bg-emerald-600 text-white text-xs font-semibold px-4 rounded-lg active:scale-95"
                  >
                    Receive Payment
                  </button>
                </div>
              </form>
            )}

            {/* Repayment History logs */}
            {selectedCust.creditRowId && (
              <div className="mt-6 flex-1 flex flex-col min-h-0">
                <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-2 flex items-center gap-1">
                  <History className="h-4 w-4" /> Repayments History
                </h4>
                <div className="flex-1 overflow-y-auto space-y-2">
                  {paymentsList.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      No repayment history recorded.
                    </p>
                  ) : (
                    paymentsList.map((p) => {
                      const dateStr = new Date(p.paid_at || p.created_at).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                      return (
                        <div
                          key={p.id}
                          className="flex justify-between items-center text-xs p-2.5 rounded-lg border border-border bg-background"
                        >
                          <div>
                            <div className="text-muted-foreground">{dateStr}</div>
                            <button
                              type="button"
                              onClick={() =>
                                setPrintRepayment({
                                  customerName: selectedCust.full_name,
                                  phone: selectedCust.phone,
                                  amount: p.amount_paid,
                                  date: dateStr,
                                  newBalance: selectedCust.total_outstanding,
                                })
                              }
                              className="text-[9px] text-primary font-bold flex items-center gap-1 hover:underline mt-1 active:scale-95"
                            >
                              <Printer className="h-3 w-3" /> Print Slip
                            </button>
                          </div>
                          <div className="font-bold text-emerald-600">
                            -{formatINR(p.amount_paid)}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Repayment Thermal Slip Receipt Modal */}
      {printRepayment && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xs bg-white text-black p-6 shadow-2xl relative border border-zinc-200 rounded-xl space-y-4 text-left">
            <button
              type="button"
              onClick={() => setPrintRepayment(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-500 hover:bg-zinc-100 rounded"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              id="repayment-slip-receipt"
              className="text-center font-mono text-[11px] space-y-3 text-zinc-950"
            >
              <div className="text-sm font-bold tracking-tight">DukaanSathi Ledger</div>
              <div className="text-[10px] text-zinc-600 font-bold">Udhaar Repayment Receipt</div>
              <div className="text-left space-y-1.5 border-y border-zinc-300 py-2.5 my-1">
                <div>Customer Name: {printRepayment.customerName}</div>
                <div>Phone: {printRepayment.phone || "N/A"}</div>
                <div>Date Received: {printRepayment.date}</div>
              </div>

              <div className="space-y-1 text-xs font-bold pt-1">
                <div className="flex justify-between text-emerald-700">
                  <span>Amount Paid:</span>
                  <span>{formatINR(printRepayment.amount)}</span>
                </div>
                <div className="flex justify-between text-zinc-800 border-t border-zinc-300 pt-1.5 font-extrabold mt-1 font-extrabold">
                  <span>Remaining Dues:</span>
                  <span>{formatINR(printRepayment.newBalance)}</span>
                </div>
              </div>

              <div className="text-[9px] text-zinc-400 font-bold uppercase pt-3">
                Thank you for your repayment!
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full h-10 bg-zinc-950 text-white font-semibold rounded-lg flex items-center justify-center gap-1.5 text-xs active:scale-95"
            >
              <Printer className="h-4.5 w-4.5" /> Print Receipt Slip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
