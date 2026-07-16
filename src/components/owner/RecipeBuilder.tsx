import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Bookmark,
  TrendingUp,
  DollarSign,
  Utensils,
  ChevronRight,
  Sparkles,
  Layers,
  Calculator,
} from "lucide-react";

interface RecipeBuilderProps {
  shopId: string;
}

export function RecipeBuilder({ shopId }: RecipeBuilderProps) {
  const { t, lang } = useI18n();
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [selectedMenuItem, setSelectedMenuItem] = useState<any | null>(null);

  // Recipe items currently set for the selected menu item
  const [recipeLines, setRecipeLines] = useState<any[]>([]);

  // Add ingredient form states
  const [selectedIngId, setSelectedIngId] = useState("");
  const [qtyUsed, setQtyUsed] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchMenuItems();
    fetchIngredients();
  }, [shopId]);

  async function fetchMenuItems() {
    const { data } = await supabase
      .from("menu_items")
      .select("*")
      .eq("shop_id", shopId)
      .eq("is_active", true)
      .order("item_name_en", { ascending: true });
    setMenuItems(data || []);
  }

  async function fetchIngredients() {
    const { data } = await supabase
      .from("ingredients")
      .select("*")
      .eq("shop_id", shopId)
      .order("ingredient_name_en", { ascending: true });
    setIngredients(data || []);
  }

  async function handleSelectMenuItem(item: any) {
    setSelectedMenuItem(item);
    fetchRecipeLines(item.id);
  }

  async function fetchRecipeLines(menuItemId: string) {
    const { data, error } = await supabase
      .from("recipe_ingredients")
      .select(
        `
        *,
        ingredients (
          id,
          ingredient_name_en,
          ingredient_name_hi,
          ingredient_name_mr,
          unit,
          average_cost_per_unit
        )
      `,
      )
      .eq("menu_item_id", menuItemId);

    if (error) console.error(error);
    else setRecipeLines(data || []);
  }

  async function handleAddIngredientToRecipe(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMenuItem || !selectedIngId || !qtyUsed) return;

    setBusy(true);
    const { error } = await supabase.from("recipe_ingredients").insert({
      menu_item_id: selectedMenuItem.id,
      ingredient_id: selectedIngId,
      quantity_used: parseFloat(qtyUsed),
    });
    setBusy(false);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Ingredient added to recipe!");
      setSelectedIngId("");
      setQtyUsed("");
      fetchRecipeLines(selectedMenuItem.id);
    }
  }

  async function handleDeleteRecipeLine(lineId: string) {
    const { error } = await supabase.from("recipe_ingredients").delete().eq("id", lineId);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Ingredient removed from recipe.");
      if (selectedMenuItem) fetchRecipeLines(selectedMenuItem.id);
    }
  }

  // Cost calculations
  const totalRecipeCost = recipeLines.reduce((sum, line) => {
    const avgCost = Number(line.ingredients?.average_cost_per_unit || 0);
    return sum + Number(line.quantity_used) * avgCost;
  }, 0);

  const profitMargin = selectedMenuItem ? selectedMenuItem.price - totalRecipeCost : 0;
  const profitPercent =
    selectedMenuItem && selectedMenuItem.price > 0
      ? (profitMargin / selectedMenuItem.price) * 100
      : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Menu items listing column */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4 flex flex-col h-[600px]">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <Utensils className="h-5 w-5 text-primary" />
          <h3 className="font-extrabold text-sm text-foreground">Menu Items Recipes</h3>
        </div>
        <div className="flex-1 overflow-y-auto space-y-1">
          {menuItems.map((item) => {
            const name = localizedName(lang, {
              en: item.item_name_en,
              hi: item.item_name_hi,
              mr: item.item_name_mr,
            });
            const isSelected = selectedMenuItem?.id === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelectMenuItem(item)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-semibold transition text-left ${
                  isSelected
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "text-muted-foreground hover:bg-muted/40 border border-transparent"
                }`}
              >
                <div>
                  <div className="font-bold text-foreground">{name}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    Price: {formatINR(item.price)}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipe editor column */}
      <div className="md:col-span-2 bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col h-[600px]">
        {!selectedMenuItem ? (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-6 text-muted-foreground space-y-3">
            <Layers className="h-10 w-10 text-muted-foreground/60 animate-pulse" />
            <h3 className="font-semibold text-sm">No Recipe Selected</h3>
            <p className="text-xs max-w-xs">
              Select a menu item from the left panel to configure its ingredients recipe.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 space-y-4">
            {/* Header info */}
            <div className="flex justify-between items-start border-b border-border pb-3">
              <div>
                <h3 className="font-black text-base text-foreground">
                  {localizedName(lang, {
                    en: selectedMenuItem.item_name_en,
                    hi: selectedMenuItem.item_name_hi,
                    mr: selectedMenuItem.item_name_mr,
                  })}{" "}
                  Recipe
                </h3>
                <p className="text-xs text-muted-foreground">
                  Configure raw stock ingredients usage.
                </p>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase font-bold text-muted-foreground">
                  Selling Price
                </div>
                <div className="text-base font-black text-primary">
                  {formatINR(selectedMenuItem.price)}
                </div>
              </div>
            </div>

            {/* Profit margin KPIs */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-muted/40 rounded-xl border border-border flex flex-col justify-between">
                <span className="text-[9px] uppercase font-bold text-muted-foreground">
                  Total Food Cost
                </span>
                <span className="text-sm font-extrabold mt-1 text-rose-600">
                  {formatINR(totalRecipeCost)}
                </span>
              </div>
              <div className="p-3 bg-muted/40 rounded-xl border border-border flex flex-col justify-between">
                <span className="text-[9px] uppercase font-bold text-muted-foreground">
                  Net Margin
                </span>
                <span
                  className={`text-sm font-extrabold mt-1 ${profitMargin >= 0 ? "text-emerald-600" : "text-rose-600"}`}
                >
                  {formatINR(profitMargin)}
                </span>
              </div>
              <div className="p-3 bg-muted/40 rounded-xl border border-border flex flex-col justify-between">
                <span className="text-[9px] uppercase font-bold text-muted-foreground">
                  Markup Percentage
                </span>
                <span className="text-sm font-extrabold mt-1 text-indigo-600">
                  {profitPercent.toFixed(1)}%
                </span>
              </div>
            </div>

            {/* Ingredients table in recipe */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
              <h4 className="text-xs font-bold uppercase text-muted-foreground mb-2">
                Recipe Composition
              </h4>
              {recipeLines.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-10 border border-dashed border-border rounded-xl">
                  No ingredients added yet. Set up the recipe below.
                </p>
              ) : (
                recipeLines.map((line) => {
                  const ingName = localizedName(lang, {
                    en: line.ingredients?.ingredient_name_en,
                    hi: line.ingredients?.ingredient_name_hi,
                    mr: line.ingredients?.ingredient_name_mr,
                  });
                  const unitCost = Number(line.ingredients?.average_cost_per_unit || 0);
                  const lineCost = Number(line.quantity_used) * unitCost;

                  return (
                    <div
                      key={line.id}
                      className="flex justify-between items-center p-3 rounded-xl border border-border bg-background"
                    >
                      <div>
                        <div className="font-bold text-xs text-foreground">{ingName}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {line.quantity_used} {line.ingredients?.unit} @ {formatINR(unitCost)}/
                          {line.ingredients?.unit}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-extrabold text-rose-600">
                          {formatINR(lineCost)}
                        </span>
                        <button
                          onClick={() => handleDeleteRecipeLine(line.id)}
                          className="p-1.5 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 rounded"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Add ingredient to recipe form */}
            <form
              onSubmit={handleAddIngredientToRecipe}
              className="border-t border-border pt-4 bg-muted/20 -mx-5 px-5 pb-1 rounded-b-2xl"
            >
              <h4 className="text-xs font-bold uppercase text-muted-foreground mb-3 flex items-center gap-1">
                <Plus className="h-4 w-4" /> Add Ingredient to Recipe
              </h4>
              <div className="flex gap-2">
                <select
                  value={selectedIngId}
                  onChange={(e) => setSelectedIngId(e.target.value)}
                  className="flex-1 h-10 rounded-lg border border-input bg-background px-3 text-xs outline-none"
                  required
                >
                  <option value="">Choose Raw Ingredient...</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {localizedName(lang, {
                        en: ing.ingredient_name_en,
                        hi: ing.ingredient_name_hi,
                        mr: ing.ingredient_name_mr,
                      })}{" "}
                      ({ing.unit})
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  value={qtyUsed}
                  onChange={(e) => setQtyUsed(e.target.value)}
                  placeholder="Qty Used"
                  className="w-24 h-10 rounded-lg border border-input bg-background text-center text-xs outline-none"
                  step="any"
                  required
                />

                <button
                  type="submit"
                  disabled={busy}
                  className="h-10 px-4 bg-primary text-primary-foreground font-semibold text-xs rounded-lg active:scale-95 disabled:opacity-50"
                >
                  Add Ingredient
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
