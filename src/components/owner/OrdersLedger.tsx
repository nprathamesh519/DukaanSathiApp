import React, { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n, localizedName } from "@/lib/i18n";
import { formatINR } from "@/lib/format";
import { Receipt, Calendar, Eye, EyeOff } from "lucide-react";

interface OrdersLedgerProps {
  shopId: string;
}

export function OrdersLedger({ shopId }: OrdersLedgerProps) {
  const { t, lang } = useI18n();
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrderItems, setSelectedOrderItems] = useState<any[]>([]);

  useEffect(() => {
    fetchOrders();
  }, [shopId]);

  async function fetchOrders() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        table_orders(table:tables(table_number))
      `,
      )
      .eq("shop_id", shopId)
      .gte("created_at", today.toISOString())
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setOrders(data || []);
  }

  async function fetchOrderDetails(orderId: string) {
    if (selectedOrderId === orderId) {
      setSelectedOrderId(null);
      setSelectedOrderItems([]);
      return;
    }

    const { data, error } = await supabase
      .from("order_items")
      .select(
        `
        *,
        menu_item:menu_items(item_name_en, item_name_hi, item_name_mr)
      `,
      )
      .eq("order_id", orderId);

    if (error) {
      console.error(error);
    } else {
      setSelectedOrderId(orderId);
      setSelectedOrderItems(data || []);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-foreground">{t("owner.orders")}</h2>
        <div className="text-xs text-muted-foreground flex items-center gap-1 font-semibold">
          <Calendar className="h-4 w-4" /> Today
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">{t("generic.empty")}</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const isExpanded = selectedOrderId === o.id;
            const timeStr = new Date(o.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={o.id}
                className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-sm text-foreground">
                      Order #{o.order_number}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {timeStr} • {o.payment_mode}
                      {o.table_orders?.table?.table_number &&
                        ` • Table ${o.table_orders.table.table_number}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="font-bold text-sm text-primary">
                      {formatINR(o.total_amount)}
                    </div>
                    <button
                      onClick={() => fetchOrderDetails(o.id)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      {isExpanded ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-border pt-3 mt-2 space-y-2">
                    <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                      Items Summary
                    </div>
                    <div className="divide-y divide-border">
                      {selectedOrderItems.map((item) => (
                        <div key={item.id} className="flex justify-between py-1.5 text-xs">
                          <div className="text-foreground">
                            {localizedName(lang, {
                              en: item.menu_item?.item_name_en,
                              hi: item.menu_item?.item_name_hi,
                              mr: item.menu_item?.item_name_mr,
                            })}{" "}
                            <span className="text-muted-foreground">x{item.quantity}</span>
                          </div>
                          <div className="font-semibold text-foreground">
                            {formatINR(item.price_at_order * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
