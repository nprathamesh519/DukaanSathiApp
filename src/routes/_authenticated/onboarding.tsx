import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitcher } from "@/lib/language-switcher";
import { slugify } from "@/lib/format";
import { Toaster, toast } from "sonner";
import { Calendar, Store, MapPin, Settings2, Sparkles, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/onboarding")({
  component: Onboarding,
});

function Onboarding() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [wizardStep, setWizardStep] = useState(1);
  const [busy, setBusy] = useState(false);

  // Form Fields State
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [restaurantType, setRestaurantType] = useState("Restaurant");
  const [gstNumber, setGstNumber] = useState("");
  const [fssaiNumber, setFssaiNumber] = useState("");

  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");

  const [openingTime, setOpeningTime] = useState("09:00");
  const [closingTime, setClosingTime] = useState("22:00");
  const [defaultLang, setDefaultLang] = useState(lang);
  const [currency, setCurrency] = useState("₹ Indian Rupee");
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  const [createdShopId, setCreatedShopId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setOwnerName(data.user.user_metadata?.full_name || "");
      }
    });
  }, []);

  async function handleFinishSetup() {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return;

    const name = shopName.trim();
    if (!name) {
      toast.error("Restaurant Name is required!");
      setWizardStep(1);
      return;
    }

    setBusy(true);

    // Save profile full name
    if (ownerName.trim()) {
      await supabase.from("profiles").upsert({
        id: user.id,
        phone: user.phone || "",
        full_name: ownerName.trim(),
        preferred_language: lang,
      });
    }

    // Insert new shop detailed row
    const { data: shopRow, error } = await supabase
      .from("shops")
      .insert({
        owner_id: user.id,
        shop_name: name,
        public_menu_slug: slugify(name),
        restaurant_type: restaurantType,
        gst_number: gstNumber.trim() || null,
        fssai_number: fssaiNumber.trim() || null,
        address: address.trim() || null,
        area: area.trim() || null,
        city: city.trim() || null,
        state: state.trim() || null,
        pincode: pincode.trim() || null,
        google_maps_location: googleMapsUrl.trim() || null,
        opening_time: openingTime,
        closing_time: closingTime,
        default_language: defaultLang,
        currency: "₹",
        timezone,
      } as any)
      .select()
      .single();

    setBusy(false);

    if (error) {
      toast.error(error.message);
    } else if (shopRow) {
      toast.success("Restaurant set up successfully!");
      setCreatedShopId(shopRow.id);
      localStorage.setItem("dukaansathi.activeShop", shopRow.id);
      setWizardStep(5); // Land on final decision step
    }
  }

  const trialEndsDate = new Date();
  trialEndsDate.setDate(trialEndsDate.getDate() + 14);
  const trialEndsStr = trialEndsDate.toLocaleDateString([], {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" />
      <header className="mx-auto flex max-w-md items-center justify-between px-5 pt-6">
        <div className="text-lg font-bold text-primary">{t("app.name")}</div>
        <LanguageSwitcher />
      </header>

      <main className="mx-auto max-w-md px-5 pb-10 pt-8">
        {/* Step Indicator */}
        <div className="flex justify-between items-center mb-6">
          {[1, 2, 3, 4, 5].map((num) => (
            <div key={num} className="flex items-center">
              <div
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  wizardStep >= num
                    ? "bg-primary text-primary-foreground font-extrabold shadow"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {num}
              </div>
              {num < 5 && (
                <div
                  className={`h-0.5 w-8 mx-1 transition-all ${
                    wizardStep > num ? "bg-primary" : "bg-muted"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Setup Wizard Steps */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-lg space-y-4">
          {/* STEP 1: Restaurant Details */}
          {wizardStep === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-1.5">
                <Store className="h-5 w-5 text-primary" /> Restaurant Details
              </h2>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Restaurant Name *
                  </label>
                  <input
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    placeholder="Sharma Cafe"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Owner Name</label>
                  <input
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Ramesh Sharma"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Restaurant Type
                  </label>
                  <select
                    value={restaurantType}
                    onChange={(e) => setRestaurantType(e.target.value)}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="Restaurant">Restaurant</option>
                    <option value="Cafe">Cafe</option>
                    <option value="Tea Stall">Tea Stall</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Juice Center">Juice Center</option>
                    <option value="Mess">Mess</option>
                    <option value="Fast Food">Fast Food</option>
                    <option value="Cloud Kitchen">Cloud Kitchen</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      GST (optional)
                    </label>
                    <input
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      placeholder="GSTIN"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      FSSAI License (optional)
                    </label>
                    <input
                      value={fssaiNumber}
                      onChange={(e) => setFssaiNumber(e.target.value)}
                      placeholder="FSSAI Number"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    />
                  </div>
                </div>
              </div>
              <button
                onClick={() => (shopName ? setWizardStep(2) : toast.error("Shop name required!"))}
                className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98"
              >
                Continue Setup
              </button>
            </div>
          )}

          {/* STEP 2: Address */}
          {wizardStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-1.5">
                <MapPin className="h-5 w-5 text-primary" /> Store Address
              </h2>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Street Address
                  </label>
                  <input
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Shop No. 12, Main Road"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Area</label>
                    <input
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="Shivaji Nagar"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">City</label>
                    <input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Pune"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">State</label>
                    <input
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Maharashtra"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Pincode</label>
                    <input
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="411001"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                      maxLength={6}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Google Maps Link
                  </label>
                  <input
                    value={googleMapsUrl}
                    onChange={(e) => setGoogleMapsUrl(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setWizardStep(1)}
                  className="flex-1 h-11 bg-secondary text-foreground font-semibold rounded-xl active:scale-98 border border-border"
                >
                  Previous
                </button>
                <button
                  onClick={() => setWizardStep(3)}
                  className="flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Business Settings */}
          {wizardStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-1.5">
                <Settings2 className="h-5 w-5 text-primary" /> Store Settings
              </h2>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Opening Time
                    </label>
                    <input
                      type="time"
                      value={openingTime}
                      onChange={(e) => setOpeningTime(e.target.value)}
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Closing Time
                    </label>
                    <input
                      type="time"
                      value={closingTime}
                      onChange={(e) => setClosingTime(e.target.value)}
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Default Currency
                  </label>
                  <input
                    value={currency}
                    disabled
                    className="h-10 w-full rounded-lg border border-input bg-muted px-3 text-sm outline-none cursor-default font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted-foreground">Time Zone</label>
                  <input
                    value="Asia/Kolkata (IST)"
                    disabled
                    className="h-10 w-full rounded-lg border border-input bg-muted px-3 text-sm outline-none cursor-default font-semibold"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setWizardStep(2)}
                  className="flex-1 h-11 bg-secondary text-foreground font-semibold rounded-xl active:scale-98 border border-border"
                >
                  Previous
                </button>
                <button
                  onClick={() => setWizardStep(4)}
                  className="flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Subscription */}
          {wizardStep === 4 && (
            <div className="space-y-4 text-center">
              <Sparkles className="h-10 w-10 text-amber-500 mx-auto animate-pulse" />
              <h2 className="text-lg font-bold text-foreground">Free Trial Activation</h2>
              <p className="text-xs text-muted-foreground px-4 leading-relaxed">
                Congratulations! We have automatically activated your 14-day premium free trial.
              </p>

              <div className="py-3 border-y border-border my-2">
                <div className="text-xs text-muted-foreground uppercase font-bold tracking-wide">
                  Trial Ends On
                </div>
                <div className="text-base font-bold text-primary mt-0.5">{trialEndsStr}</div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setWizardStep(3)}
                  className="flex-1 h-11 bg-secondary text-foreground font-semibold rounded-xl active:scale-98 border border-border"
                >
                  Previous
                </button>
                <button
                  onClick={handleFinishSetup}
                  disabled={busy}
                  className="flex-1 h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98"
                >
                  {busy ? "..." : "Activate & Go"}
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Initial Setup Decisions */}
          {wizardStep === 5 && (
            <div className="space-y-4 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
              <h2 className="text-lg font-bold text-foreground">Setup Complete!</h2>
              <p className="text-xs text-muted-foreground px-4">
                Your store has been created successfully. Would you like to add some menu items now
                or skip to the dashboard?
              </p>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => navigate({ to: "/owner" })}
                  className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl active:scale-98"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => navigate({ to: "/owner" })}
                  className="w-full h-11 bg-secondary text-foreground font-semibold rounded-xl border border-border active:scale-98"
                >
                  Skip & Add Menu Later
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
