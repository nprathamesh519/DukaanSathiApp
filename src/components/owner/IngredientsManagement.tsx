import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import { Plus, Settings, AlertTriangle, ArrowRight } from "lucide-react";

interface IngredientsManagementProps {
  shopId: string;
}

export function IngredientsManagement({ shopId }: IngredientsManagementProps) {
  const { t, lang } = useI18n();
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [selectedIng, setSelectedIng] = useState<any | null>(null);
  const [selectedMenuItemId, setSelectedMenuItemId] = useState("");
  const [recipeQty, setRecipeQty] = useState("");
  const [recipes, setRecipes] = useState<any[]>([]);

  // Add Ingredient form states
  const [ingNameEn, setIngNameEn] = useState("");
  const [ingNameHi, setIngNameHi] = useState("");
  const [ingNameMr, setIngNameMr] = useState("");
  const [ingUnit, setIngUnit] = useState("kg");
  const [ingStock, setIngStock] = useState("");
  const [ingThreshold, setIngThreshold] = useState("");
  const [ingCost, setIngCost] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // Purchase state
  const [purchQty, setPurchQty] = useState("");
  const [purchCost, setPurchCost] = useState("");

  useEffect(() => {
    fetchIngredients();
    fetchMenuItems();
  }, [shopId]);

  async function fetchIngredients() {
    const { data, error } = await supabase
      .from("ingredients")
      .select("*")
      .eq("shop_id", shopId)
      .order("ingredient_name_en", { ascending: true });

    if (error) console.error(error);
    else setIngredients(data || []);
  }

  async function fetchMenuItems() {
    const { data } = await supabase
      .from("menu_items")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_active", true);
    setMenuItems(data || []);
  }

  async function handleAddIngredient(e: React.FormEvent) {
    e.preventDefault();
    if (!ingNameEn.trim() || !ingUnit) return;

    const { error } = await supabase.from("ingredients").insert({
      shop_id: shopId,
      ingredient_name_en: ingNameEn.trim(),
      ingredient_name_hi: ingNameHi.trim() || null,
      ingredient_name_mr: ingNameMr.trim() || null,
      unit: ingUnit,
      current_stock: ingStock ? parseFloat(ingStock) : 0,
      low_stock_alert_threshold: ingThreshold ? parseFloat(ingThreshold) : null,
      average_cost_per_unit: ingCost ? parseFloat(ingCost) : null,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Ingredient added!");
      setIngNameEn("");
      setIngNameHi("");
      setIngNameMr("");
      setIngStock("");
      setIngThreshold("");
      setIngCost("");
      setShowAddForm(false);
      fetchIngredients();
    }
  }

  async function handlePurchaseSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qty = parseFloat(purchQty);
    const cost = parseFloat(purchCost);
    if (!selectedIng || isNaN(qty) || qty <= 0 || isNaN(cost) || cost < 0) return;

    // Create purchase transaction
    const costPerUnit = cost / qty;
    const { error: purchErr } = await supabase.from("ingredient_purchases").insert({
      ingredient_id: selectedIng.id,
      quantity: qty,
      total_cost: cost,
      cost_per_unit: costPerUnit,
    });

    if (purchErr) {
      toast.error(purchErr.message);
      return;
    }

    // Update stock and average cost
    const newStock = Number(selectedIng.current_stock) + qty;
    const currentAvgCost = Number(selectedIng.average_cost_per_unit || 0);
    const nextAvgCost = currentAvgCost > 0 ? (currentAvgCost + costPerUnit) / 2 : costPerUnit;

    const { error: ingErr } = await supabase
      .from("ingredients")
      .update({
        current_stock: newStock,
        average_cost_per_unit: nextAvgCost,
      })
      .eq("id", selectedIng.id);

    if (ingErr) {
      toast.error(ingErr.message);
    } else {
      toast.success("Purchase recorded!");
      setPurchQty("");
      setPurchCost("");
      setSelectedIng({
        ...selectedIng,
        current_stock: newStock,
        average_cost_per_unit: nextAvgCost,
      });
      fetchIngredients();
    }
  }

  async function fetchRecipeList(menuItemId: string) {
    if (!menuItemId) {
      setRecipes([]);
      return;
    }

    const { data, error } = await supabase
      .from("recipe_ingredients")
      .select(
        `
        *,
        ingredient:ingredients(ingredient_name_en, ingredient_name_hi, ingredient_name_mr, unit)
      `,
      )
      .eq("menu_item_id", menuItemId);

    if (error) console.error(error);
    else setRecipes(data || []);
  }

  async function handleAddRecipeItem(e: React.FormEvent) {
    e.preventDefault();
    const qty = parseFloat(recipeQty);
    if (!selectedMenuItemId || !selectedIng || isNaN(qty) || qty <= 0) return;

    // Check if recipe row exists
    const { data: existing } = await supabase
      .from("recipe_ingredients")
      .select("id")
      .eq("menu_item_id", selectedMenuItemId)
      .eq("ingredient_id", selectedIng.id)
      .maybeSingle();

    let err = null;
    if (existing) {
      const { error } = await supabase
        .from("recipe_ingredients")
        .update({ quantity_used: qty })
        .eq("id", existing.id);
      err = error;
    } else {
      const { error } = await supabase.from("recipe_ingredients").insert({
        menu_item_id: selectedMenuItemId,
        ingredient_id: selectedIng.id,
        quantity_used: qty,
      });
      err = error;
    }

    if (err) {
      toast.error(err.message);
    } else {
      toast.success("Recipe ingredient mapped!");
      setRecipeQty("");
      fetchRecipeList(selectedMenuItemId);
    }
  }

  async function handleDeleteRecipeItem(recipeId: string) {
    const { error } = await supabase.from("recipe_ingredients").delete().eq("id", recipeId);
    if (error) toast.error(error.message);
    else {
      toast.success("Recipe item removed.");
      fetchRecipeList(selectedMenuItemId);
    }
  }

  const totalValue = ingredients.reduce((sum, ing) => {
    return sum + Number(ing.current_stock) * Number(ing.average_cost_per_unit || 0);
  }, 0);
  const lowStockItems = ingredients.filter(
    (i) => i.low_stock_alert_threshold && i.current_stock <= i.low_stock_alert_threshold,
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">{t("owner.ingredients")}</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      {/* Inventory Dashboard KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Total Ingredients
          </div>
          <div className="text-lg font-bold text-foreground mt-0.5">{ingredients.length}</div>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Inventory Value
          </div>
          <div className="text-lg font-bold text-emerald-600 mt-0.5">{formatINR(totalValue)}</div>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            Low Stock Alerts
          </div>
          <div
            className={`text-lg font-bold mt-0.5 ${lowStockItems > 0 ? "text-rose-600 animate-pulse" : "text-foreground"}`}
          >
            {lowStockItems} Items
          </div>
        </div>
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <div className="text-[10px] uppercase font-bold text-muted-foreground">
            UOM Categories
          </div>
          <div className="text-lg font-bold text-indigo-600 mt-0.5">5 Standard</div>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddIngredient}
          className="bg-card border border-border rounded-xl p-4 space-y-4 shadow-sm"
        >
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">English Name</label>
              <input
                type="text"
                value={ingNameEn}
                onChange={(e) => setIngNameEn(e.target.value)}
                placeholder="e.g. Paneer"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Hindi Name</label>
              <input
                type="text"
                value={ingNameHi}
                onChange={(e) => setIngNameHi(e.target.value)}
                placeholder="पनीर"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Marathi Name</label>
              <input
                type="text"
                value={ingNameMr}
                onChange={(e) => setIngNameMr(e.target.value)}
                placeholder="पनीर"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Unit</label>
              <select
                value={ingUnit}
                onChange={(e) => setIngUnit(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="L">L</option>
                <option value="ml">ml</option>
                <option value="pcs">pcs</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Initial Stock</label>
              <input
                type="number"
                value={ingStock}
                onChange={(e) => setIngStock(e.target.value)}
                placeholder="10"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">Low Alert Limit</label>
              <input
                type="number"
                value={ingThreshold}
                onChange={(e) => setIngThreshold(e.target.value)}
                placeholder="2"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-muted-foreground">
                Cost per Unit (₹)
              </label>
              <input
                type="number"
                value={ingCost}
                onChange={(e) => setIngCost(e.target.value)}
                placeholder="300"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="h-10 bg-primary text-primary-foreground text-sm font-semibold px-4 rounded-lg active:scale-95"
          >
            Save Ingredient
          </button>
        </form>
      )}

      {/* Grid view of stock item list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Inventory Stock list
          </h3>
          <div className="divide-y divide-border">
            {ingredients.map((ing) => {
              const name = localizedName(lang, {
                en: ing.ingredient_name_en,
                hi: ing.ingredient_name_hi,
                mr: ing.ingredient_name_mr,
              });

              const isLowStock =
                ing.low_stock_alert_threshold && ing.current_stock <= ing.low_stock_alert_threshold;

              return (
                <button
                  key={ing.id}
                  onClick={() => setSelectedIng(ing)}
                  className="w-full flex items-center justify-between py-2.5 text-left active:bg-muted/10"
                >
                  <div>
                    <div className="font-semibold text-foreground flex items-center gap-1">
                      {name}
                      {isLowStock && (
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-500 animate-pulse" />
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">Unit: {ing.unit}</div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-bold text-sm ${isLowStock ? "text-rose-600" : "text-foreground"}`}
                    >
                      {ing.current_stock} {ing.unit}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      Cost:{" "}
                      {ing.average_cost_per_unit ? formatINR(ing.average_cost_per_unit) : "N/A"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recipe mappings editor side */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1">
            <Settings className="h-4 w-4 text-primary" /> Recipe ingredient Mapping
          </h3>
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-muted-foreground">
              Choose Menu Item
            </label>
            <select
              value={selectedMenuItemId}
              onChange={(e) => {
                setSelectedMenuItemId(e.target.value);
                fetchRecipeList(e.target.value);
              }}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none"
            >
              <option value="">Select menu item...</option>
              {menuItems.map((m) => (
                <option key={m.id} value={m.id}>
                  {localizedName(lang, {
                    en: m.item_name_en,
                    hi: m.item_name_hi,
                    mr: m.item_name_mr,
                  })}
                </option>
              ))}
            </select>
          </div>

          {selectedMenuItemId && (
            <div className="space-y-4 border-t border-border pt-4">
              {/* Ingredient select */}
              <form onSubmit={handleAddRecipeItem} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={selectedIng ? selectedIng.id : ""}
                    onChange={(e) =>
                      setSelectedIng(ingredients.find((i) => i.id === e.target.value))
                    }
                    className="h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                    required
                  >
                    <option value="">Select Ingredient...</option>
                    {ingredients.map((i) => (
                      <option key={i.id} value={i.id}>
                        {localizedName(lang, {
                          en: i.ingredient_name_en,
                          hi: i.ingredient_name_hi,
                          mr: i.ingredient_name_mr,
                        })}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={recipeQty}
                      onChange={(e) => setRecipeQty(e.target.value)}
                      placeholder={`Qty (${selectedIng?.unit || "unit"})`}
                      className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                      required
                    />
                    <button
                      type="submit"
                      className="h-10 bg-primary text-primary-foreground text-xs font-semibold px-4 rounded-lg active:scale-95"
                    >
                      Map
                    </button>
                  </div>
                </div>
              </form>

              {/* Recipe items list */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-muted-foreground uppercase">
                  Recipe ingredients Formula
                </h4>
                {recipes.length === 0 ? (
                  <p className="text-center py-4 text-xs text-muted-foreground">
                    No ingredients mapped yet.
                  </p>
                ) : (
                  recipes.map((r) => (
                    <div
                      key={r.id}
                      className="flex justify-between items-center text-xs p-2 rounded-lg border border-border bg-muted/20"
                    >
                      <div>
                        <span className="font-semibold text-foreground">
                          {localizedName(lang, {
                            en: r.ingredient?.ingredient_name_en,
                            hi: r.ingredient?.ingredient_name_hi,
                            mr: r.ingredient?.ingredient_name_mr,
                          })}
                        </span>{" "}
                        <span className="text-muted-foreground">
                          ({r.quantity_used} {r.ingredient?.unit})
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteRecipeItem(r.id)}
                        className="text-rose-500 hover:bg-rose-500/10 p-1 rounded"
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Log Purchase Details Sidepanel */}
      {selectedIng && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-card border-l border-border h-full flex flex-col shadow-2xl p-6 overflow-y-auto">
            <div className="flex justify-between items-center pb-4 border-b border-border">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {localizedName(lang, {
                    en: selectedIng.ingredient_name_en,
                    hi: selectedIng.ingredient_name_hi,
                    mr: selectedIng.ingredient_name_mr,
                  })}
                </h3>
                <span className="text-xs text-muted-foreground">Refill Stock Inventory</span>
              </div>
              <button
                onClick={() => setSelectedIng(null)}
                className="p-2 text-muted-foreground hover:bg-muted rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20 flex justify-between items-center">
              <div className="text-sm font-semibold text-muted-foreground">
                Current Stock Balance:
              </div>
              <div className="text-xl font-bold text-primary">
                {selectedIng.current_stock} {selectedIng.unit}
              </div>
            </div>

            {/* Purchase Form */}
            <form
              onSubmit={handlePurchaseSubmit}
              className="mt-6 space-y-3 bg-muted/10 p-4 rounded-xl border border-border"
            >
              <h4 className="text-xs font-bold uppercase text-muted-foreground">
                Log Stock Purchase
              </h4>
              <div className="space-y-2">
                <input
                  type="number"
                  value={purchQty}
                  onChange={(e) => setPurchQty(e.target.value)}
                  placeholder={`Quantity to Add (${selectedIng.unit})`}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  required
                />
                <input
                  type="number"
                  value={purchCost}
                  onChange={(e) => setPurchCost(e.target.value)}
                  placeholder="Total Cost paid (₹)"
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none"
                  required
                />
                <button
                  type="submit"
                  className="w-full h-10 bg-primary text-primary-foreground text-xs font-semibold rounded-lg active:scale-95"
                >
                  Log Supply Refill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
