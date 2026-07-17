import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import { Users, Plus, DollarSign, CalendarCheck, QrCode, Search, Trash2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

interface StaffManagementProps {
  shopId: string;
}

export function StaffManagement({ shopId }: StaffManagementProps) {
  const { t } = useI18n();
  const [staffList, setStaffList] = useState<any[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<any | null>(null);
  const [advances, setAdvances] = useState<any[]>([]);
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [advanceNote, setAdvanceNote] = useState("");
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffRole, setNewStaffRole] = useState("Waiter");
  const [newStaffSalary, setNewStaffSalary] = useState("");
  const [newStaffPhone, setNewStaffPhone] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [attendanceStatuses, setAttendanceStatuses] = useState<Record<string, string>>({});

  const [shopSlug, setShopSlug] = useState("");
  const [selectedInviteRole, setSelectedInviteRole] = useState<string | null>(null);
  const [inviteRoleDropdown, setInviteRoleDropdown] = useState("waiter");
  const [searchQuery, setSearchQuery] = useState("");

  const [pendingRequests, setPendingRequests] = useState<any[]>([]);

  useEffect(() => {
    fetchStaff();
    fetchPendingRequests();
    supabase
      .from("shops")
      .select("public_menu_slug")
      .eq("id", shopId)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.public_menu_slug) {
          setShopSlug(data.public_menu_slug);
        }
      });
  }, [shopId]);

  async function fetchPendingRequests() {
    const { data } = await supabase
      .from("shop_members")
      .select(
        `
        id,
        invited_phone,
        role,
        is_active,
        staff:staff(id, staff_name, phone)
      `,
      )
      .eq("shop_id", shopId)
      .eq("is_active", false);
    setPendingRequests(data || []);
  }

  async function handleApproveRequest(memberId: string) {
    const { error } = await supabase
      .from("shop_members")
      .update({ is_active: true, accepted_at: new Date().toISOString() })
      .eq("id", memberId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Staff request approved successfully!");
      fetchPendingRequests();
      fetchStaff();
    }
  }

  async function handleRejectRequest(memberId: string) {
    const { error } = await supabase.from("shop_members").delete().eq("id", memberId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Staff request rejected.");
      fetchPendingRequests();
    }
  }

  useEffect(() => {
    if (staffList.length > 0) {
      fetchAttendance();
    }
  }, [attendanceDate, staffList]);

  async function fetchStaff() {
    const { data, error } = await supabase
      .from("staff")
      .select("*")
      .eq("shop_id", shopId)
      .order("staff_name", { ascending: true });

    if (error) console.error(error);
    else setStaffList(data || []);
  }

  const [payrollStats, setPayrollStats] = useState({
    totalSalary: 0,
    totalPaid: 0,
    remaining: 0,
    fullyPaidCount: 0,
    unpaidCount: 0,
  });

  const [staffPaidAmounts, setStaffPaidAmounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (staffList.length > 0) {
      fetchAttendance();
      fetchPayrollStats();
    }
  }, [attendanceDate, staffList]);

  async function fetchPayrollStats() {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data: advances } = await supabase
      .from("staff_advances")
      .select("staff_id, amount")
      .gte("given_at", startOfMonth.toISOString())
      .in(
        "staff_id",
        staffList.map((s) => s.id),
      );

    const paidAmounts: Record<string, number> = {};
    if (advances) {
      advances.forEach((adv) => {
        paidAmounts[adv.staff_id] = (paidAmounts[adv.staff_id] || 0) + adv.amount;
      });
    }

    let totalSalary = 0;
    let totalPaid = 0;
    let fullyPaidCount = 0;
    let unpaidCount = 0;

    staffList.forEach((s) => {
      const salary = s.monthly_salary || 0;
      const paid = paidAmounts[s.id] || 0;
      totalSalary += salary;
      totalPaid += paid;
      if (salary > 0 && paid >= salary) {
        fullyPaidCount++;
      } else {
        unpaidCount++;
      }
    });

    setStaffPaidAmounts(paidAmounts);
    setPayrollStats({
      totalSalary,
      totalPaid,
      remaining: totalSalary - totalPaid,
      fullyPaidCount,
      unpaidCount,
    });
  }

  async function fetchAttendance() {
    const { data, error } = await supabase
      .from("staff_attendance")
      .select("*")
      .eq("date", attendanceDate)
      .in(
        "staff_id",
        staffList.map((s) => s.id),
      );

    if (error) {
      console.error(error);
    } else {
      const statuses: Record<string, string> = {};
      data?.forEach((row) => {
        statuses[row.staff_id] = row.status || "Absent";
      });
      setAttendanceStatuses(statuses);
    }
  }

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!newStaffName.trim()) return;

    const { error } = await supabase.from("staff").insert({
      shop_id: shopId,
      staff_name: newStaffName.trim(),
      role: newStaffRole,
      monthly_salary: newStaffSalary ? parseFloat(newStaffSalary) : null,
      phone: newStaffPhone.trim() || null,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Staff added!");
      setNewStaffName("");
      setNewStaffPhone("");
      setNewStaffSalary("");
      setShowAddForm(false);
      fetchStaff();
    }
  }

  async function handleUpdateAttendance(staffId: string, status: string) {
    // Check if row already exists for this date/staff
    const { data: existing } = await supabase
      .from("staff_attendance")
      .select("id")
      .eq("staff_id", staffId)
      .eq("date", attendanceDate)
      .maybeSingle();

    let err = null;
    if (existing) {
      const { error } = await supabase
        .from("staff_attendance")
        .update({ status })
        .eq("id", existing.id);
      err = error;
    } else {
      const { error } = await supabase
        .from("staff_attendance")
        .insert({ staff_id: staffId, date: attendanceDate, status });
      err = error;
    }

    if (err) {
      toast.error(err.message);
    } else {
      setAttendanceStatuses((prev) => ({ ...prev, [staffId]: status }));
      toast.success("Attendance updated!");
    }
  }

  async function handleSelectStaff(staff: any) {
    setSelectedStaff(staff);
    // Fetch advances list
    const { data, error } = await supabase
      .from("staff_advances")
      .select("*")
      .eq("staff_id", staff.id)
      .order("given_at", { ascending: false });

    if (error) console.error(error);
    else setAdvances(data || []);
  }

  async function handleLogAdvance(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(advanceAmount);
    if (!selectedStaff || isNaN(amt) || amt <= 0) return;

    const { error } = await supabase.from("staff_advances").insert({
      staff_id: selectedStaff.id,
      amount: amt,
      note: advanceNote.trim() || null,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Advance recorded!");
      setAdvanceAmount("");
      setAdvanceNote("");
      handleSelectStaff(selectedStaff);
    }
  }

  async function handleDeleteStaff(id: string) {
    if (!confirm("Are you sure you want to remove this staff member?")) return;
    const { error } = await supabase.from("staff").delete().eq("id", id);
    if (error) {
      if (error.code === '23503') {
        toast.error("Cannot delete staff because they have associated attendance or salary records.");
      } else {
        toast.error(error.message);
      }
    } else {
      toast.success("Staff deleted.");
      if (selectedStaff?.id === id) setSelectedStaff(null);
      fetchStaff();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">{t("owner.staff")}</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg"
        >
          <Plus className="h-4 w-4" /> Add Staff
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddStaff}
          className="bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm"
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Staff Name</label>
              <input
                type="text"
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="e.g. Raju"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Role</label>
              <select
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="Cook">Cook</option>
                <option value="Waiter">Waiter</option>
                <option value="Helper">Helper</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Monthly Salary (₹)
              </label>
              <input
                type="number"
                value={newStaffSalary}
                onChange={(e) => setNewStaffSalary(e.target.value)}
                placeholder="e.g. 15000"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Phone Number</label>
              <input
                type="tel"
                value={newStaffPhone}
                onChange={(e) => setNewStaffPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                maxLength={10}
              />
            </div>
          </div>
          <button
            type="submit"
            className="h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95"
          >
            Save Employee
          </button>
        </form>
      )}

      {/* Pending Staff Join Requests */}
      {pendingRequests.length > 0 && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-rose-900 flex items-center gap-1.5 animate-pulse">
            🔔 New Staff Onboarding Requests ({pendingRequests.length})
          </h3>
          <div className="divide-y divide-rose-200">
            {pendingRequests.map((req) => (
              <div key={req.id} className="flex justify-between items-center py-3 text-xs">
                <div>
                  <div className="font-extrabold text-rose-950">
                    {req.staff?.staff_name || "New Candidate"}
                  </div>
                  <div className="text-[10px] text-rose-700 capitalize mt-0.5">
                    Role: {req.role} • Phone: {req.invited_phone}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApproveRequest(req.id)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg active:scale-95 transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleRejectRequest(req.id)}
                    className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg active:scale-95 transition"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Daily Attendance Tracker Section */}
      {staffList.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
              <CalendarCheck className="h-4 w-4 text-primary" /> Daily Attendance Tracker
            </h3>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="rounded-lg border border-border bg-background px-3 py-1 text-xs text-foreground outline-none font-semibold"
            />
          </div>

          <div className="divide-y divide-border">
            {staffList.map((s) => {
              const currentStatus = attendanceStatuses[s.id] || "Absent";
              return (
                <div key={s.id} className="flex justify-between items-center py-2 text-sm">
                  <div>
                    <div className="font-semibold text-foreground">{s.staff_name}</div>
                    <div className="text-[10px] text-muted-foreground">{s.role}</div>
                  </div>
                  <div className="flex gap-1.5">
                    {["Present", "Absent", "Half Day"].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleUpdateAttendance(s.id, status)}
                        className={`text-xs px-2.5 py-1 rounded-md border font-medium transition ${
                          currentStatus === status
                            ? status === "Present"
                              ? "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 font-bold"
                              : status === "Absent"
                                ? "bg-rose-500/15 text-rose-600 border-rose-500/30 font-bold"
                                : "bg-amber-500/15 text-amber-600 border-amber-500/30 font-bold"
                            : "bg-background text-muted-foreground border-border hover:bg-muted"
                        }`}
                      >
                        {status === "Half Day" ? "Half" : status}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Staff employee cards */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Employee Ledger & Salary Advances
          </h3>
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search staff by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus:border-primary transition"
            />
          </div>
        </div>

        {/* Payroll KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl border border-border bg-card shadow-sm">
            <div className="text-[10px] uppercase font-bold text-muted-foreground">
              Total Payroll
            </div>
            <div className="font-extrabold text-foreground">
              {formatINR(payrollStats.totalSalary)}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 shadow-sm">
            <div className="text-[10px] uppercase font-bold text-emerald-700">Salary Paid</div>
            <div className="font-extrabold text-emerald-600">
              {formatINR(payrollStats.totalPaid)}
            </div>
          </div>
          <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 shadow-sm">
            <div className="text-[10px] uppercase font-bold text-rose-700">Remaining Pay</div>
            <div className="font-extrabold text-rose-600">{formatINR(payrollStats.remaining)}</div>
          </div>
          <div className="p-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 shadow-sm">
            <div className="text-[10px] uppercase font-bold text-indigo-700">Staff Status</div>
            <div className="font-extrabold text-indigo-600">
              {payrollStats.fullyPaidCount} Paid{" "}
              <span className="text-indigo-400 font-normal">/</span> {payrollStats.unpaidCount}{" "}
              Unpaid
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {staffList
            .filter((s) => s.staff_name.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((s) => {
              const salary = s.monthly_salary || 0;
              const paid = staffPaidAmounts[s.id] || 0;
              const remaining = Math.max(0, salary - paid);
              return (
                <button
                  key={s.id}
                  onClick={() => handleSelectStaff(s)}
                  className="flex items-center justify-between p-4 rounded-xl border border-border bg-card shadow-sm text-left active:scale-98 transition relative group"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteStaff(s.id);
                    }}
                    className="absolute top-2 right-2 p-1.5 text-rose-500 hover:bg-rose-500/20 rounded transition opacity-0 group-hover:opacity-100 md:opacity-100"
                    title="Delete Staff"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
                      {s.staff_name[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-foreground">{s.staff_name}</div>
                      <div className="text-[10px] text-muted-foreground">{s.role}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-muted-foreground uppercase mb-1">
                      Monthly: {formatINR(salary)}
                    </div>
                    {remaining === 0 && salary > 0 ? (
                      <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded uppercase">
                        Fully Paid
                      </span>
                    ) : (
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-bold text-emerald-600">
                          Paid: {formatINR(paid)}
                        </span>
                        <span className="text-[10px] font-bold text-rose-500">
                          Remaining: {formatINR(remaining)}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
        </div>
      </div>
      {/* Invite Staff Section */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
          <QrCode className="h-4 w-4 text-primary" /> Invite Staff
        </h3>
        <p className="text-xs text-muted-foreground">
          Select a role, generate the custom onboarding QR code, and share the invitation link.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 items-end max-w-md pt-1">
          <div className="flex-1 space-y-1">
            <label className="text-xs font-semibold text-muted-foreground">Select Role</label>
            <select
              value={inviteRoleDropdown}
              onChange={(e) => setInviteRoleDropdown(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none font-semibold text-foreground"
            >
              <option value="waiter">Waiter</option>
              <option value="chef">Chef</option>
              <option value="cashier">Cashier</option>
              <option value="manager">Manager</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setSelectedInviteRole(inviteRoleDropdown)}
            className="h-10 bg-primary text-primary-foreground text-xs font-bold px-4 rounded-lg active:scale-95 transition"
          >
            Generate Role QR
          </button>
        </div>
      </div>

      {/* Invite Modal for QR Code Display */}
      {selectedInviteRole && (
        <div className="fixed inset-0 z-50 bg-background/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-6 text-center space-y-4 animate-scale-in">
            <div className="flex justify-between items-start">
              <div className="text-left">
                <h4 className="font-extrabold text-foreground capitalize text-sm">
                  Invite {selectedInviteRole}
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Let staff scan this QR or copy the link below.
                </p>
              </div>
              <button
                onClick={() => setSelectedInviteRole(null)}
                className="p-1 hover:bg-muted rounded text-muted-foreground text-xs"
              >
                ✕
              </button>
            </div>

            {/* QR Rendering */}
            <div className="bg-white p-4 rounded-xl border border-border inline-block mx-auto shadow-inner">
              <QRCodeSVG
                value={`https://dukaansathi.com/staff/join/${selectedInviteRole}/${shopSlug || "restaurant"}`}
                size={180}
              />
            </div>

            {/* Link copier */}
            <div className="space-y-1">
              <input
                type="text"
                readOnly
                value={`https://dukaansathi.com/staff/join/${selectedInviteRole}/${shopSlug || "restaurant"}`}
                className="w-full h-9 px-3 rounded bg-muted border border-border text-[9px] text-muted-foreground font-mono select-all outline-none"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    `https://dukaansathi.com/staff/join/${selectedInviteRole}/${shopSlug || "restaurant"}`,
                  );
                  toast.success("Invitation Link copied to clipboard!");
                }}
                className="w-full h-9 bg-primary text-primary-foreground text-xs font-bold rounded-lg active:scale-95"
              >
                Copy Invite Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Advance / Salary Payment Modal */}
      {selectedStaff && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-start pb-4 border-b border-border">
              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-foreground">
                  {selectedStaff.staff_name}
                </h3>
                <div className="flex gap-2 text-xs font-semibold">
                  <span className="text-muted-foreground bg-muted px-2 py-0.5 rounded uppercase">
                    {selectedStaff.role}
                  </span>
                  <span className="text-primary bg-primary/10 px-2 py-0.5 rounded">
                    Monthly: {formatINR(selectedStaff.monthly_salary || 0)}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedStaff(null)}
                className="p-1.5 text-muted-foreground hover:bg-muted rounded-lg transition"
              >
                ✕
              </button>
            </div>

            {/* Quick Status */}
            {(() => {
              const salary = selectedStaff.monthly_salary || 0;
              const paid = staffPaidAmounts[selectedStaff.id] || 0;
              const remaining = Math.max(0, salary - paid);

              return (
                <div className="my-5 p-4 rounded-xl border border-border bg-muted/20 flex justify-between items-center">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-muted-foreground">
                      This Month's Balance
                    </div>
                    {remaining === 0 && salary > 0 ? (
                      <div className="text-emerald-600 font-extrabold text-sm mt-1">FULLY PAID</div>
                    ) : (
                      <div className="text-rose-600 font-extrabold text-sm mt-1">
                        {formatINR(remaining)} Remaining
                      </div>
                    )}
                  </div>
                  {remaining > 0 && (
                    <button
                      onClick={() => {
                        setAdvanceAmount(remaining.toString());
                        setAdvanceNote("Salary Settlement");
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg active:scale-95 transition shadow-sm"
                    >
                      Settle Full Salary
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Payment Log Form */}
            <form
              onSubmit={handleLogAdvance}
              className="space-y-3 bg-muted/10 p-4 rounded-xl border border-border shadow-sm"
            >
              <h4 className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5 mb-3">
                <DollarSign className="h-4 w-4 text-primary" /> Log Payment or Advance
              </h4>
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={advanceAmount}
                    onChange={(e) => setAdvanceAmount(e.target.value)}
                    placeholder="Amount (₹)"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-semibold outline-none focus:border-primary transition"
                    required
                  />
                  <select
                    value={advanceNote}
                    onChange={(e) => setAdvanceNote(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-semibold outline-none focus:border-primary transition text-foreground"
                  >
                    <option value="">Select Type</option>
                    <option value="Salary Payment">Salary Payment</option>
                    <option value="Advance Payment">Advance Payment</option>
                    <option value="Bonus">Bonus</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold rounded-lg active:scale-95 transition shadow-sm"
                >
                  Confirm Payment
                </button>
              </div>
            </form>

            {/* Payment History */}
            <div className="mt-6 flex-1 flex flex-col min-h-0">
              <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-wider mb-3">
                Payment History
              </h4>
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {advances.length === 0 ? (
                  <div className="text-center py-8 px-4 rounded-xl border border-dashed border-border">
                    <p className="text-sm text-muted-foreground font-medium">
                      No payments logged yet.
                    </p>
                  </div>
                ) : (
                  advances.map((a) => {
                    const dateObj = new Date(a.given_at);
                    const dateStr = dateObj.toLocaleDateString([], {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                    const timeStr = dateObj.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                    const isSalary = a.note?.toLowerCase().includes("salary");

                    return (
                      <div
                        key={a.id}
                        className="flex justify-between items-center p-3 rounded-xl border border-border bg-card shadow-sm hover:border-primary/30 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center font-bold ${isSalary ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}
                          >
                            ₹
                          </div>
                          <div>
                            <div className="font-extrabold text-foreground text-sm">
                              {formatINR(a.amount)}
                            </div>
                            {a.note && (
                              <div className="text-[10px] text-muted-foreground font-semibold mt-0.5">
                                {a.note}
                              </div>
                            )}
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
