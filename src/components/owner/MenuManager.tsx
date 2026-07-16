import React, { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import {
  Plus,
  ToggleLeft,
  ToggleRight,
  Trash2,
  QrCode,
  Printer,
  X,
  Copy,
  Edit,
  Search,
  SlidersHorizontal,
  Bookmark,
  Calendar,
  Grid,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

interface MenuManagerProps {
  shopId: string;
  slug: string;
}

export function MenuManager({ shopId, slug }: MenuManagerProps) {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);

  // View/Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [selectedTableForQr, setSelectedTableForQr] = useState<any | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("All");
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [sortBy, setSortBy] = useState<"display" | "price-asc" | "price-desc" | "alpha">("display");

  // Form states
  const [nameEn, setNameEn] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [nameMr, setNameMr] = useState("");
  const [category, setCategory] = useState("General");
  const [price, setPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [gstPercent, setGstPercent] = useState("");
  const [prepTime, setPrepTime] = useState("");
  const [isVeg, setIsVeg] = useState(true);
  const [isJain, setIsJain] = useState(false);
  const [spicyLevel, setSpicyLevel] = useState("medium");
  const [description, setDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  useEffect(() => {
    fetchMenuItems();
    fetchTables();
  }, [shopId]);

  async function fetchMenuItems() {
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) console.error(error);
    else setItems(data || []);
  }

  async function fetchTables() {
    const { data } = await supabase
      .from("tables")
      .select("*")
      .eq("shop_id", shopId)
      .order("table_number", { ascending: true });
    setTables(data || []);
  }

  function handleEditClick(item: any) {
    setEditingItem(item);
    setNameEn(item.item_name_en || "");
    setNameHi(item.item_name_hi || "");
    setNameMr(item.item_name_mr || "");
    setCategory(item.category || "General");
    setPrice(item.price ? item.price.toString() : "");
    setCostPrice(item.cost_price ? item.cost_price.toString() : "");
    setDiscountPrice(item.discount_price ? item.discount_price.toString() : "");
    setGstPercent(item.gst_percent ? item.gst_percent.toString() : "");
    setPrepTime(item.preparation_time ? item.preparation_time.toString() : "");
    setIsVeg(item.is_veg);
    setIsJain(item.is_jain || false);
    setSpicyLevel(item.spicy_level || "medium");
    setDescription(item.description || "");
    setPhotoUrl(item.photo_url || "");
    setShowAddForm(true);
  }

  function resetForm() {
    setNameEn("");
    setNameHi("");
    setNameMr("");
    setCategory("General");
    setPrice("");
    setCostPrice("");
    setDiscountPrice("");
    setGstPercent("");
    setPrepTime("");
    setIsVeg(true);
    setIsJain(false);
    setSpicyLevel("medium");
    setDescription("");
    setPhotoUrl("");
    setEditingItem(null);
    setShowAddForm(false);
  }

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!nameEn.trim() || !price) return;

    const payload = {
      shop_id: shopId,
      item_name_en: nameEn.trim(),
      item_name_hi: nameHi.trim() || null,
      item_name_mr: nameMr.trim() || null,
      category: category.trim() || "General",
      price: parseFloat(price),
      cost_price: costPrice ? parseFloat(costPrice) : null,
      discount_price: discountPrice ? parseFloat(discountPrice) : null,
      gst_percent: gstPercent ? parseFloat(gstPercent) : null,
      preparation_time: prepTime ? parseInt(prepTime) : null,
      is_veg: isVeg,
      is_jain: isJain,
      spicy_level: spicyLevel,
      description: description.trim() || null,
      photo_url: photoUrl.trim() || null,
      is_available: true,
      is_active: true,
    };

    if (editingItem) {
      const { error } = await supabase.from("menu_items").update(payload).eq("id", editingItem.id);

      if (error) toast.error(error.message);
      else {
        toast.success("Menu item updated!");
        resetForm();
        fetchMenuItems();
      }
    } else {
      const { error } = await supabase.from("menu_items").insert(payload);
      if (error) toast.error(error.message);
      else {
        toast.success("Menu item added!");
        resetForm();
        fetchMenuItems();
      }
    }
  }

  async function handleDuplicateItem(item: any) {
    const { error } = await supabase.from("menu_items").insert({
      shop_id: shopId,
      item_name_en: `${item.item_name_en} (Copy)`,
      item_name_hi: item.item_name_hi ? `${item.item_name_hi} (कॉपी)` : null,
      item_name_mr: item.item_name_mr ? `${item.item_name_mr} (कॉपी)` : null,
      category: item.category,
      price: item.price,
      cost_price: item.cost_price,
      discount_price: item.discount_price,
      gst_percent: item.gst_percent,
      preparation_time: item.preparation_time,
      is_veg: item.is_veg,
      is_jain: item.is_jain,
      spicy_level: item.spicy_level,
      description: item.description,
      photo_url: item.photo_url,
      is_available: item.is_available,
      is_active: true,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Item duplicated!");
      fetchMenuItems();
    }
  }

  async function handleToggleAvailability(item: any) {
    const nextVal = !item.is_available;
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: nextVal })
      .eq("id", item.id);

    if (error) {
      toast.error(error.message);
    } else {
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, is_available: nextVal } : it)),
      );
      toast.success("Availability updated!");
    }
  }

  async function handleDeleteItem(id: string) {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    const { error } = await supabase.from("menu_items").update({ is_active: false }).eq("id", id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Item deleted.");
      fetchMenuItems();
    }
  }

  function triggerPrint() {
    const printContent = document.getElementById("printable-qr-card");
    if (!printContent) return;
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(
        "<html><head><title>Print QR</title>" +
          "<style>" +
          "body { display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }" +
          ".border-2 { border: 2px dashed #f97316; padding: 24px; border-radius: 16px; text-align: center; font-family: sans-serif; }" +
          "img { display: block; margin: 16px auto; }" +
          "</style>" +
          "</head><body>" +
          printContent.outerHTML +
          "</body></html>",
      );
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  }

  // Filtered & Sorted list
  const filteredSortedItems = useMemo(() => {
    return items
      .filter((it) => {
        const name = localizedName(lang, {
          en: it.item_name_en,
          hi: it.item_name_hi,
          mr: it.item_name_mr,
        }).toLowerCase();

        const cat = it.category?.toLowerCase() || "";
        const priceStr = it.price.toString();
        const matchesSearch =
          name.includes(searchQuery.toLowerCase()) ||
          cat.includes(searchQuery.toLowerCase()) ||
          priceStr.includes(searchQuery);

        const matchesCat =
          selectedCategoryFilter === "All" || it.category === selectedCategoryFilter;

        const matchesVeg =
          vegFilter === "all" ||
          (vegFilter === "veg" && it.is_veg) ||
          (vegFilter === "non-veg" && !it.is_veg);

        return matchesSearch && matchesCat && matchesVeg;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "alpha") return a.item_name_en.localeCompare(b.item_name_en);
        return a.display_order - b.display_order;
      });
  }, [items, searchQuery, selectedCategoryFilter, vegFilter, sortBy, lang]);

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(items.map((i) => i.category || "General")))];
  }, [items]);

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/menu/${slug}`
      : `https://dukaansathi.in/menu/${slug}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">{t("owner.menu")}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedTableForQr(tables[0] || { table_number: "General" })}
            className="flex items-center gap-1.5 border border-border bg-card text-card-foreground text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-muted"
          >
            <QrCode className="h-4 w-4" /> Menu QR Codes
          </button>
          <button
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg"
          >
            <Plus className="h-4 w-4" /> Add Item
          </button>
        </div>
      </div>

      {/* Menu Statistics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-card border border-border p-4 rounded-xl shadow-sm">
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Total Menu Items
          </div>
          <div className="text-lg font-bold text-foreground">{items.length}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">Available</div>
          <div className="text-lg font-bold text-emerald-600">
            {items.filter((i) => i.is_available).length}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">Unavailable</div>
          <div className="text-lg font-bold text-rose-600">
            {items.filter((i) => !i.is_available).length}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase font-bold text-muted-foreground">Categories</div>
          <div className="text-lg font-bold text-indigo-600">{categories.length - 1}</div>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      {showAddForm && (
        <form
          onSubmit={handleSaveItem}
          className="bg-card border border-border rounded-xl p-5 space-y-4 shadow-md"
        >
          <div className="flex justify-between items-center border-b border-border pb-3">
            <h3 className="font-extrabold text-sm text-foreground">
              {editingItem ? "Edit Menu Item" : "Create Menu Item"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                English Item Name *
              </label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Masala Dosa"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Hindi Item Name</label>
              <input
                type="text"
                value={nameHi}
                onChange={(e) => setNameHi(e.target.value)}
                placeholder="मसाला डोसा"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Marathi Item Name
              </label>
              <input
                type="text"
                value={nameMr}
                onChange={(e) => setNameMr(e.target.value)}
                placeholder="मसाला डोसा"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snacks">Snacks</option>
                <option value="Fast Food">Fast Food</option>
                <option value="Beverages">Beverages</option>
                <option value="Desserts">Desserts</option>
                <option value="General">General</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Selling Price *</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="80"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Cost Price (Owner Only)
              </label>
              <input
                type="number"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="e.g. 35"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Discount Price</label>
              <input
                type="number"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="e.g. 70"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">GST %</label>
              <input
                type="number"
                value={gstPercent}
                onChange={(e) => setGstPercent(e.target.value)}
                placeholder="e.g. 5"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Prep Time (Mins)
              </label>
              <input
                type="number"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="e.g. 15"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Type</label>
              <select
                value={isVeg ? "veg" : "non-veg"}
                onChange={(e) => setIsVeg(e.target.value === "veg")}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="veg">Vegetarian 🟢</option>
                <option value="non-veg">Non-Vegetarian 🔴</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Spicy Level</label>
              <select
                value={spicyLevel}
                onChange={(e) => setSpicyLevel(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="mild">Mild 🌶️</option>
                <option value="medium">Medium 🌶️🌶️</option>
                <option value="spicy">Spicy 🌶️🌶️🌶️</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Photo URL</label>
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Image URL"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Description / Notes
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief item details"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-3">
            <button
              type="button"
              onClick={resetForm}
              className="h-10 px-4 rounded-lg bg-secondary text-foreground border border-border text-sm font-semibold active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold active:scale-95"
            >
              {editingItem ? "Update Item" : "Create Item"}
            </button>
          </div>
        </form>
      )}

      {/* Search, filters, sort controls */}
      <div className="bg-card border border-border rounded-xl p-4 space-y-3 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Search bar */}
          <div className="flex-1 flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-1.5">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by food name, category, price..."
              className="h-7 w-full bg-transparent text-xs text-foreground outline-none"
            />
          </div>

          {/* Category filter select */}
          <select
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
          >
            <option value="All">All Categories</option>
            {categories
              .filter((c) => c !== "All")
              .map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
          </select>

          {/* Veg filter select */}
          <select
            value={vegFilter}
            onChange={(e) => setVegFilter(e.target.value as any)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
          >
            <option value="all">All Types</option>
            <option value="veg">Veg 🟢</option>
            <option value="non-veg">Non-Veg 🔴</option>
          </select>

          {/* Sort order select */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
          >
            <option value="display">Custom Order</option>
            <option value="price-asc">Price Low to High</option>
            <option value="price-desc">Price High to Low</option>
            <option value="alpha">Alphabetical</option>
          </select>
        </div>
      </div>

      {/* Catalog items display list */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Store Catalog Items ({filteredSortedItems.length})
        </h3>
        <div className="divide-y divide-border">
          {filteredSortedItems.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">
              No matching items in your catalog.
            </p>
          ) : (
            filteredSortedItems.map((item) => {
              const name = localizedName(lang, {
                en: item.item_name_en,
                hi: item.item_name_hi,
                mr: item.item_name_mr,
              });

              return (
                <div key={item.id} className="flex justify-between items-center py-4 text-sm gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.photo_url ? (
                      <img
                        src={item.photo_url}
                        className="h-12 w-12 rounded-lg object-cover flex-shrink-0"
                        alt=""
                      />
                    ) : (
                      <div className="h-12 w-12 bg-muted flex items-center justify-center rounded-lg text-xl flex-shrink-0">
                        {item.is_veg ? "🟢" : "🔴"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-foreground flex items-center gap-1.5">
                        <span className="truncate">{name}</span>
                        <span className="text-[10px] opacity-75">
                          {item.spicy_level === "mild"
                            ? "🌶️"
                            : item.spicy_level === "spicy"
                              ? "🌶️🌶️🌶️"
                              : "🌶️🌶️"}
                        </span>
                      </div>
                      {item.description && (
                        <div className="text-xs text-muted-foreground truncate max-w-xs">
                          {item.description}
                        </div>
                      )}
                      <div className="text-[9px] text-muted-foreground font-semibold flex items-center gap-2 mt-1">
                        <span>Category: {item.category || "General"}</span>
                        {item.preparation_time && <span>• Prep: {item.preparation_time}m</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right pr-2">
                      <div className="font-extrabold text-primary">{formatINR(item.price)}</div>
                      {item.discount_price && (
                        <div className="text-[10px] line-through text-muted-foreground">
                          {formatINR(item.discount_price)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      className="p-1 text-muted-foreground"
                      title="Availability"
                    >
                      {item.is_available ? (
                        <ToggleRight className="h-7 w-7 text-emerald-500" />
                      ) : (
                        <ToggleLeft className="h-7 w-7 text-muted-foreground" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDuplicateItem(item)}
                      className="p-2 text-muted-foreground hover:bg-secondary rounded-lg"
                      title="Duplicate"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEditClick(item)}
                      className="p-2 text-muted-foreground hover:bg-secondary rounded-lg"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-2 text-muted-foreground hover:bg-rose-50 hover:text-rose-600 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Printable QR Code Modal Panel */}
      {selectedTableForQr && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl p-6 relative flex flex-col items-center text-center space-y-4">
            <button
              onClick={() => setSelectedTableForQr(null)}
              className="absolute top-4 right-4 p-2 text-muted-foreground hover:bg-muted rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-foreground">Print Menu QR Code</h3>

            {/* Table switcher dropdown */}
            <div className="w-full">
              <label className="block text-xs font-semibold text-muted-foreground text-left mb-1">
                Select Table for QR Code
              </label>
              <select
                value={selectedTableForQr.id || "General"}
                onChange={(e) => {
                  const tableId = e.target.value;
                  const found = tables.find((t) => t.id === tableId);
                  setSelectedTableForQr(found || { table_number: "General" });
                }}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none text-left"
              >
                <option value="General">General Counter QR</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    Table {t.table_number}
                  </option>
                ))}
              </select>
            </div>

            {/* Printable container box */}
            <div
              id="printable-qr-card"
              className="border-2 border-primary border-dashed p-6 rounded-2xl bg-white text-black space-y-3"
            >
              <div className="text-xl font-bold tracking-tight text-primary">DukaanSathi Menu</div>
              <div className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
                {selectedTableForQr.table_number !== "General"
                  ? `Table Number: ${selectedTableForQr.table_number}`
                  : "Scan for Menu"}
              </div>
              <div className="flex justify-center p-2 bg-white rounded-lg">
                <QRCodeSVG
                  value={
                    publicUrl + (selectedTableForQr.id ? `?table=${selectedTableForQr.id}` : "")
                  }
                  size={176}
                />
              </div>
              <div className="text-[10px] text-zinc-400 font-medium">Scan to view menu & order</div>
            </div>

            <button
              onClick={triggerPrint}
              className="w-full h-11 bg-primary text-primary-foreground font-semibold rounded-xl flex items-center justify-center gap-2 active:scale-95"
            >
              <Printer className="h-5 w-5" /> Print QR Code
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
