import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import {
  Landmark,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  TrendingUp,
  SlidersHorizontal,
  Bookmark,
  Sparkles,
  ClipboardList,
} from "lucide-react";

interface ExpensesLedgerProps {
  shopId: string;
}

export function ExpensesLedger({ shopId }: ExpensesLedgerProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"expenses" | "shifts" | "pandl">("expenses");

  // Data list states
  const [expenses, setExpenses] = useState<any[]>([]);
  const [ordersToday, setOrdersToday] = useState<any[]>([]);
  const [cashSessions, setCashSessions] = useState<any[]>([]);

  // Add Expense form states
  const [category, setCategory] = useState("Rent");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  // Shift cash session state
  const [openingCashInput, setOpeningCashInput] = useState("");
  const [closingCashInput, setClosingCashInput] = useState("");
  const [activeSession, setActiveSession] = useState<any | null>(null);

  useEffect(() => {
    fetchExpenses();
    fetchOrdersToday();
    fetchCashSessions();
  }, [shopId]);

  async function fetchExpenses() {
    const { data } = await supabase
      .from("expenses" as any)
      .select("*")
      .eq("shop_id", shopId)
      .order("date", { ascending: false });
    setExpenses(data || []);
  }

  async function fetchOrdersToday() {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const { data } = await supabase
      .from("orders")
      .select("total_amount, payment_mode, created_at")
      .eq("shop_id", shopId)
      .gte("created_at", startOfDay.toISOString());
    setOrdersToday(data || []);
  }

  async function fetchCashSessions() {
    const { data, error } = await supabase
      .from("cash_sessions" as any)
      .select("*")
      .eq("shop_id", shopId)
      .order("opened_at", { ascending: false });

    if (error) {
      console.error(error);
    } else {
      setCashSessions(data || []);
      const active = data?.find((s) => s.status === "open");
      setActiveSession(active || null);
    }
  }

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) return;

    setLoading(true);
    const { error } = await supabase.from("expenses" as any).insert({
      shop_id: shopId,
      category,
      amount: parseFloat(amount),
      note: note.trim() || null,
      date,
    });

    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Expense logged successfully!");
      setAmount("");
      setNote("");
      fetchExpenses();
    }
  }

  async function handleDeleteExpense(id: string) {
    if (!confirm("Are you sure you want to delete this expense?")) return;
    const { error } = await supabase
      .from("expenses" as any)
      .delete()
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Expense log deleted.");
      fetchExpenses();
    }
  }

  // Shifts start/end
  async function handleOpenShift(e: React.FormEvent) {
    e.preventDefault();
    const cash = parseFloat(openingCashInput);
    if (isNaN(cash) || cash < 0) return;

    const { data, error } = await supabase
      .from("cash_sessions" as any)
      .insert({
        shop_id: shopId,
        opening_cash: cash,
        status: "open",
      })
      .select()
      .single();

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Cash shift session started!");
      setOpeningCashInput("");
      fetchCashSessions();
    }
  }

  async function handleCloseShift(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSession) return;
    const actual = parseFloat(closingCashInput);
    if (isNaN(actual) || actual < 0) return;

    // Expected cash = opening cash + cash sales - cash expenses
    const expected =
      Number(activeSession.opening_cash) + totalCashSalesToday - totalCashExpensesToday;

    const { error } = await supabase
      .from("cash_sessions" as any)
      .update({
        closing_cash: expected,
        actual_cash: actual,
        status: "closed",
        closed_at: new Date().toISOString(),
      })
      .eq("id", activeSession.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Cash shift session closed!");
      setClosingCashInput("");
      fetchCashSessions();
    }
  }

  // Calculated values
  const totalCashSalesToday = useMemo(() => {
    return ordersToday
      .filter((o) => o.payment_mode === "Cash")
      .reduce((s, o) => s + Number(o.total_amount), 0);
  }, [ordersToday]);

  const totalCashExpensesToday = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return expenses.filter((e) => e.date === today).reduce((s, e) => s + Number(e.amount), 0);
  }, [expenses]);

  const expensesMonth = useMemo(() => {
    const currentMonth = new Date().getMonth();
    return expenses
      .filter((e) => new Date(e.date).getMonth() === currentMonth)
      .reduce((s, e) => s + Number(e.amount), 0);
  }, [expenses]);

  const salesMonth = useMemo(() => {
    // Basic fallback representation of revenue
    return ordersToday.reduce((s, o) => s + Number(o.total_amount), 0);
  }, [ordersToday]);

  const profitLossData = useMemo(() => {
    const foodCost = salesMonth * 0.35; // Estimated 35% food cost
    const net = salesMonth - foodCost - expensesMonth;
    return {
      revenue: salesMonth,
      foodCost,
      expenses: expensesMonth,
      net,
    };
  }, [salesMonth, expensesMonth]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">Accounting & Cash Book</h2>
      </div>

      {/* Accounts Dashboard KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 bg-card border border-border p-4 rounded-2xl shadow-sm">
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Today's Expenses
          </div>
          <div className="text-lg font-bold text-rose-600">{formatINR(totalCashExpensesToday)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Monthly Expenses
          </div>
          <div className="text-lg font-bold text-rose-600">{formatINR(expensesMonth)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">Monthly Sales</div>
          <div className="text-lg font-bold text-emerald-600">{formatINR(salesMonth)}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">Shift Status</div>
          <div
            className={`text-xs font-black uppercase tracking-wide mt-2 px-2 py-0.5 rounded w-fit ${
              activeSession ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
            }`}
          >
            {activeSession ? "Shift Active" : "No Shift Active"}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-muted p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("expenses")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "expenses" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Add Expense
        </button>
        <button
          onClick={() => setActiveTab("shifts")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "shifts" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Daily Cash Book
        </button>
        <button
          onClick={() => setActiveTab("pandl")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "pandl" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Profit & Loss
        </button>
      </div>

      {/* Tab: Expenses */}
      {activeTab === "expenses" && (
        <div className="space-y-6">
          {/* Add Expense Form */}
          <form
            onSubmit={handleAddExpense}
            className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-sm"
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Landmark className="h-4 w-4 text-primary" /> Record Business Expense
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none font-semibold text-foreground"
                >
                  <option value="Rent">Rent</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Gas">Gas</option>
                  <option value="Internet">Internet</option>
                  <option value="Salaries">Salaries</option>
                  <option value="Water">Water</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Repairs">Repairs</option>
                  <option value="Miscellaneous">Miscellaneous</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Amount (₹) *</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="850"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-muted-foreground">
                  Description / Invoice Number
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Gas cylinder refill receipt"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-10 px-5 bg-primary text-primary-foreground text-xs font-bold rounded-lg active:scale-95 disabled:opacity-50"
            >
              Log Expense
            </button>
          </form>

          {/* Expenses history list */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Expenses Ledger Log
            </h3>
            <div className="divide-y divide-border">
              {expenses.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">
                  No expenses logged yet.
                </p>
              ) : (
                expenses.map((exp) => (
                  <div key={exp.id} className="flex justify-between items-center py-3 text-xs">
                    <div>
                      <div className="font-bold text-foreground">{exp.category}</div>
                      {exp.note && (
                        <div className="text-muted-foreground text-[10px] mt-0.5">{exp.note}</div>
                      )}
                      <div className="text-[9px] text-muted-foreground mt-0.5">
                        Date: {exp.date}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-rose-600">-{formatINR(exp.amount)}</span>
                      <button
                        onClick={() => handleDeleteExpense(exp.id)}
                        className="p-1.5 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Shifts & Cash Book */}
      {activeTab === "shifts" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Shift session manager */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Shift Session Cashier
            </h3>

            {!activeSession ? (
              <form onSubmit={handleOpenShift} className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Open your cashier counter drawer shift before logging orders today.
                </p>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Opening Cash Drawer Counter (₹)
                  </label>
                  <input
                    type="number"
                    value={openingCashInput}
                    onChange={(e) => setOpeningCashInput(e.target.value)}
                    placeholder="e.g. 5000"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-11 bg-primary text-primary-foreground font-semibold text-xs rounded-xl active:scale-95"
                >
                  Start Shift Session
                </button>
              </form>
            ) : (
              <form onSubmit={handleCloseShift} className="space-y-4">
                <div className="p-3 border border-emerald-500/20 bg-emerald-500/5 text-emerald-800 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>Shift Opened:</span>
                    <span className="font-bold">
                      {new Date(activeSession.opened_at).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Opening Cash:</span>
                    <span className="font-bold">{formatINR(activeSession.opening_cash)}</span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-500/20 pt-1 mt-1 font-bold">
                    <span>Cash Sales Today:</span>
                    <span>{formatINR(totalCashSalesToday)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-rose-700">
                    <span>Cash Expenses Today:</span>
                    <span>-{formatINR(totalCashExpensesToday)}</span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-500/20 pt-1 mt-1 font-extrabold text-sm">
                    <span>Expected Drawer Cash:</span>
                    <span>
                      {formatINR(
                        Number(activeSession.opening_cash) +
                          totalCashSalesToday -
                          totalCashExpensesToday,
                      )}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Actual Drawer Cash Checked (₹)
                  </label>
                  <input
                    type="number"
                    value={closingCashInput}
                    onChange={(e) => setClosingCashInput(e.target.value)}
                    placeholder="Enter actual drawer cash"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 bg-rose-600 text-white font-semibold text-xs rounded-xl active:scale-95"
                >
                  End Shift & Close Drawer
                </button>
              </form>
            )}
          </div>

          {/* Past shift session history logs */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Previous Shifts Cashier History
            </h3>
            <div className="divide-y divide-border overflow-y-auto max-h-60">
              {cashSessions.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-6">
                  No shift sessions logged yet.
                </p>
              ) : (
                cashSessions.map((s) => {
                  const dateStr = new Date(s.opened_at).toLocaleDateString([], {
                    month: "short",
                    day: "numeric",
                  });
                  const diff = s.actual_cash ? Number(s.actual_cash) - Number(s.closing_cash) : 0;
                  const diffColor =
                    diff === 0 ? "text-emerald-600" : diff > 0 ? "text-blue-600" : "text-rose-600";

                  return (
                    <div key={s.id} className="py-3 text-xs flex justify-between items-center">
                      <div>
                        <div className="font-bold text-foreground">Drawer Date: {dateStr}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          Opening: {formatINR(s.opening_cash)} • Status: {s.status}
                        </div>
                      </div>
                      {s.status === "closed" && (
                        <div className="text-right">
                          <div className="font-semibold">Actual: {formatINR(s.actual_cash)}</div>
                          <div className={`text-[10px] font-bold ${diffColor}`}>
                            Diff: {diff >= 0 ? "+" : ""}
                            {formatINR(diff)}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: P&L Statement */}
      {activeTab === "pandl" && (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm max-w-md space-y-4">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <TrendingUp className="h-5 w-5 text-primary" /> Monthly Profit & Loss Statement (P&L)
          </h3>
          <div className="space-y-3 pt-2 text-xs">
            <div className="flex justify-between items-center h-10 border-b border-border pb-1">
              <span className="font-semibold text-muted-foreground">Total Revenue / Sales</span>
              <span className="font-extrabold text-emerald-600 text-sm">
                {formatINR(profitLossData.revenue)}
              </span>
            </div>

            <div className="flex justify-between items-center h-10 border-b border-border pb-1">
              <span className="font-semibold text-muted-foreground">
                Cost of Goods (35% Food Cost Est)
              </span>
              <span className="font-bold text-rose-600">-{formatINR(profitLossData.foodCost)}</span>
            </div>

            <div className="flex justify-between items-center h-10 border-b border-border pb-1">
              <span className="font-semibold text-muted-foreground">Total Expenses Logged</span>
              <span className="font-bold text-rose-600">-{formatINR(profitLossData.expenses)}</span>
            </div>

            <div className="flex justify-between items-center h-12 pt-2 border-t border-border mt-3 font-extrabold text-sm">
              <span>Estimated Net Profit</span>
              <span
                className={
                  profitLossData.net >= 0 ? "text-emerald-600 text-lg" : "text-rose-600 text-lg"
                }
              >
                {formatINR(profitLossData.net)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
