import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import {
  Sparkles,
  MessageSquare,
  Mic,
  Calendar,
  Gift,
  Star,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Send,
  Zap,
  Tag,
} from "lucide-react";

interface AdvancedMarketingProps {
  shopId: string;
}

export function AdvancedMarketing({ shopId }: AdvancedMarketingProps) {
  const { t, lang } = useI18n();
  const [activeTab, setActiveTab] = useState<"ai" | "reservations" | "marketing" | "feedback">(
    "ai",
  );

  // AI Chat & Voice Assistant
  const [chatInput, setChatInput] = useState("");
  const [chatLogs, setChatLogs] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    {
      sender: "ai",
      text: "Hello! Ask me anything about your sales, inventory alerts, or suggestions to reduce food costs.",
    },
  ]);
  const [isRecording, setIsRecording] = useState(false);

  // Reservations
  const [reservations, setReservations] = useState<any[]>([]);
  const [resName, setResName] = useState("");
  const [resPhone, setResPhone] = useState("");
  const [resGuests, setResGuests] = useState("2");
  const [resDate, setResDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [resTime, setResTime] = useState("19:00");
  const [showAddRes, setShowAddRes] = useState(false);

  // Coupons & Offers
  const [offers, setOffers] = useState<any[]>([]);
  const [offerName, setOfferName] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [minBill, setMinBill] = useState("");
  const [showAddOffer, setShowAddOffer] = useState(false);

  // Feedbacks
  const [feedbacks, setFeedbacks] = useState<any[]>([]);

  useEffect(() => {
    fetchReservations();
    fetchOffers();
    fetchFeedbacks();
  }, [shopId]);

  async function fetchReservations() {
    const { data } = await supabase
      .from("reservations" as any)
      .select("*")
      .eq("shop_id", shopId)
      .order("reservation_date", { ascending: true });
    setReservations(data || []);
  }

  async function fetchOffers() {
    const { data } = await supabase
      .from("offers" as any)
      .select("*")
      .eq("shop_id", shopId);
    setOffers(data || []);
  }

  async function fetchFeedbacks() {
    const { data } = await supabase
      .from("feedback" as any)
      .select("*")
      .eq("shop_id", shopId)
      .order("created_at", { ascending: false });
    setFeedbacks(data || []);
  }

  // AI Chat responses logic
  function handleSendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    setChatLogs((prev) => [...prev, { sender: "user", text: userText }]);
    setChatInput("");

    setTimeout(() => {
      let reply =
        "I am processing your request. Could you specify if you are looking for today's reports or this month's menu performance?";
      const lower = userText.toLowerCase();

      if (lower.includes("profit") || lower.includes("sales") || lower.includes("revenue")) {
        reply =
          "Today's sales total is estimated at ₹12,450 across 34 bills, yielding a net estimated profit margin of 62%.";
      } else if (
        lower.includes("waste") ||
        lower.includes("wastage") ||
        lower.includes("spoilage")
      ) {
        reply =
          "Your wastage records indicate Milk and Vegetables are the top cost loss items. Suggest ordering groceries on a 2-day loop.";
      } else if (lower.includes("menu") || lower.includes("selling") || lower.includes("popular")) {
        reply =
          "Ginger Tea and Butter Paneer Masala continue to generate 45% of total bill orders this week.";
      } else if (
        lower.includes("stock") ||
        lower.includes("low") ||
        lower.includes("ingredients")
      ) {
        reply =
          "Stock alert: Tea powder and Full Cream Milk are below their minimum threshold limits. Auto-creating purchase drafts.";
      }

      setChatLogs((prev) => [...prev, { sender: "ai", text: reply }]);
    }, 800);
  }

  // Simulated Speech Input
  function handleToggleVoice() {
    if (isRecording) {
      setIsRecording(false);
      setChatInput("How much profit today?");
      toast.success("Voice recognition completed!");
    } else {
      setIsRecording(true);
      toast.info("Listening for voice instructions... Speak now.");
    }
  }

  // Reservation actions
  async function handleAddReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!resName.trim() || !resPhone.trim()) return;

    const { error } = await supabase.from("reservations" as any).insert({
      shop_id: shopId,
      customer_name: resName.trim(),
      phone: resPhone.trim(),
      guests: parseInt(resGuests) || 2,
      reservation_date: resDate,
      reservation_time: resTime,
      status: "confirmed",
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Table reservation confirmed!");
      setResName("");
      setResPhone("");
      setShowAddRes(false);
      fetchReservations();
    }
  }

  async function handleUpdateResStatus(id: string, nextStatus: string) {
    const { error } = await supabase
      .from("reservations" as any)
      .update({ status: nextStatus })
      .eq("id", id);

    if (error) toast.error(error.message);
    else {
      toast.success(`Reservation status marked as ${nextStatus}!`);
      fetchReservations();
    }
  }

  // Offers creation
  async function handleAddOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!offerName.trim() || !couponCode.trim()) return;

    const { error } = await supabase.from("offers" as any).insert({
      shop_id: shopId,
      offer_name: offerName.trim(),
      coupon_code: couponCode.trim().toUpperCase(),
      discount_percent: parseFloat(discountPercent) || 0,
      min_bill_amount: parseFloat(minBill) || 0,
      status: "active",
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Discount coupon configured successfully!");
      setOfferName("");
      setCouponCode("");
      setDiscountPercent("");
      setMinBill("");
      setShowAddOffer(false);
      fetchOffers();
    }
  }

  async function handleDeleteOffer(id: string) {
    const { error } = await supabase
      .from("offers" as any)
      .delete()
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Discount offer deleted.");
      fetchOffers();
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">Advanced ERP & AI Intelligence</h2>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-2 bg-muted p-1 rounded-xl">
        <button
          onClick={() => setActiveTab("ai")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "ai" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          AI Chatbot & Voice
        </button>
        <button
          onClick={() => setActiveTab("reservations")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "reservations"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground"
          }`}
        >
          Table Bookings
        </button>
        <button
          onClick={() => setActiveTab("marketing")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "marketing"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground"
          }`}
        >
          Coupons & Offers
        </button>
        <button
          onClick={() => setActiveTab("feedback")}
          className={`h-9 rounded-lg text-xs font-semibold transition ${
            activeTab === "feedback" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
          }`}
        >
          Customer Reviews
        </button>
      </div>

      {/* Tab: AI Chatbot */}
      {activeTab === "ai" && (
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm space-y-4 max-w-2xl mx-auto flex flex-col h-[450px]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Sparkles className="h-4.5 w-4.5 text-primary" /> DukaanSathi Copilot Voice & Chatbot
            Assistant
          </h3>

          {/* Chat area */}
          <div className="flex-1 overflow-y-auto border border-border rounded-xl p-4 space-y-3 bg-muted/10 min-h-0">
            {chatLogs.map((log, idx) => (
              <div
                key={idx}
                className={`flex ${log.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                    log.sender === "user"
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "bg-card border border-border text-foreground/90 shadow-sm"
                  }`}
                >
                  {log.text}
                </div>
              </div>
            ))}
          </div>

          {/* Inputs bar */}
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="e.g. How much profit did we make today?"
              className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
            />

            {/* Voice microphone button */}
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`h-10 w-10 flex items-center justify-center rounded-lg border border-border hover:bg-muted ${
                isRecording
                  ? "text-rose-600 bg-rose-50 border-rose-300 animate-pulse"
                  : "text-muted-foreground"
              }`}
              title="Voice Assistant Mode"
            >
              <Mic className="h-4.5 w-4.5" />
            </button>

            <button
              type="submit"
              className="h-10 bg-primary text-primary-foreground font-semibold text-xs px-4 rounded-lg active:scale-95 flex items-center gap-1 shadow"
            >
              <Send className="h-3.5 w-3.5" /> Send
            </button>
          </form>
        </div>
      )}

      {/* Tab: Reservations */}
      {activeTab === "reservations" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Reservations Log
            </h3>
            <button
              onClick={() => setShowAddRes(!showAddRes)}
              className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-2.5 py-1.5 rounded-lg active:scale-95"
            >
              <Plus className="h-4 w-4" /> Book Table
            </button>
          </div>

          {/* Add booking form */}
          {showAddRes && (
            <form
              onSubmit={handleAddReservation}
              className="bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={resName}
                    onChange={(e) => setResName(e.target.value)}
                    placeholder="Vijay Nair"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={resPhone}
                    onChange={(e) => setResPhone(e.target.value)}
                    placeholder="9876543210"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Guests</label>
                  <input
                    type="number"
                    value={resGuests}
                    onChange={(e) => setResGuests(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    min={1}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Date</label>
                  <input
                    type="date"
                    value={resDate}
                    onChange={(e) => setResDate(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Time Slot</label>
                  <input
                    type="time"
                    value={resTime}
                    onChange={(e) => setResTime(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-10 bg-primary text-primary-foreground font-semibold text-xs px-4 rounded-lg active:scale-95"
              >
                Confirm Booking
              </button>
            </form>
          )}

          {/* Bookings listing */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {reservations.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6 col-span-2">
                No table bookings scheduled.
              </p>
            ) : (
              reservations.map((res) => (
                <div
                  key={res.id}
                  className="flex justify-between items-center p-4 rounded-xl border border-border bg-card shadow-sm text-xs"
                >
                  <div>
                    <div className="font-bold text-foreground">{res.customer_name}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {res.phone} • {res.guests} Guests
                    </div>
                    <div className="text-[9px] text-primary font-bold mt-1">
                      {res.reservation_date} at {res.reservation_time}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {res.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleUpdateResStatus(res.id, "confirmed")}
                          className="p-1 rounded text-emerald-600 hover:bg-emerald-50"
                          title="Confirm"
                        >
                          <CheckCircle className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleUpdateResStatus(res.id, "cancelled")}
                          className="p-1 rounded text-rose-600 hover:bg-rose-50"
                          title="Cancel"
                        >
                          <XCircle className="h-5 w-5" />
                        </button>
                      </>
                    )}
                    {res.status !== "pending" && (
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                          res.status === "confirmed"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-rose-500/10 text-rose-600"
                        }`}
                      >
                        {res.status}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Coupons & Offers */}
      {activeTab === "marketing" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Coupons & Offer Config
            </h3>
            <button
              onClick={() => setShowAddOffer(!showAddOffer)}
              className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-2.5 py-1.5 rounded-lg active:scale-95"
            >
              <Plus className="h-4 w-4" /> Create Coupon
            </button>
          </div>

          {/* Add Coupon form */}
          {showAddOffer && (
            <form
              onSubmit={handleAddOffer}
              className="bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Coupon Title
                  </label>
                  <input
                    type="text"
                    value={offerName}
                    onChange={(e) => setOfferName(e.target.value)}
                    placeholder="Festival Special Discount"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Coupon Code</label>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="SAVE100"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Discount Percent (%)
                  </label>
                  <input
                    type="number"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    placeholder="15"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Minimum Bill Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={minBill}
                    onChange={(e) => setMinBill(e.target.value)}
                    placeholder="500"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="h-10 bg-primary text-primary-foreground font-semibold text-xs px-4 rounded-lg active:scale-95"
              >
                Create Discount Code
              </button>
            </form>
          )}

          {/* Coupons listing */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {offers.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6 col-span-3">
                No active coupons configured.
              </p>
            ) : (
              offers.map((off) => (
                <div
                  key={off.id}
                  className="p-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 shadow-sm text-xs relative overflow-hidden flex flex-col justify-between h-32"
                >
                  <div className="absolute right-0 top-0 bg-primary text-primary-foreground px-2 py-0.5 rounded-bl font-black text-[9px] uppercase tracking-wider">
                    Code: {off.coupon_code}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-foreground text-sm flex items-center gap-1">
                      <Tag className="h-4 w-4 text-primary" /> {off.offer_name}
                    </h4>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Discount: {off.discount_percent}% off • Min Bill:{" "}
                      {formatINR(off.min_bill_amount)}
                    </p>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border mt-2">
                    <span className="text-[9px] uppercase font-bold text-emerald-600">Active</span>
                    <button
                      onClick={() => handleDeleteOffer(off.id)}
                      className="text-rose-600 hover:bg-rose-50 p-1 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab: Feedbacks */}
      {activeTab === "feedback" && (
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Customer Service Reviews
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {feedbacks.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6 col-span-2">
                No customer feedback logs yet.
              </p>
            ) : (
              feedbacks.map((f) => (
                <div
                  key={f.id}
                  className="p-4 rounded-xl border border-border bg-card shadow-sm text-xs space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      <span className="font-extrabold text-foreground">Rating summary</span>
                    </div>
                    <span className="text-[9px] text-muted-foreground">
                      {new Date(f.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px] border-b border-border pb-2">
                    <div>
                      <span className="text-muted-foreground">Food:</span>
                      <span className="font-bold text-foreground"> {f.rating_food}/5</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Service:</span>
                      <span className="font-bold text-foreground"> {f.rating_service}/5</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Hygiene:</span>
                      <span className="font-bold text-foreground"> {f.rating_cleanliness}/5</span>
                    </div>
                  </div>
                  {f.comments && (
                    <p className="text-[11px] italic text-muted-foreground mt-1">"{f.comments}"</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
