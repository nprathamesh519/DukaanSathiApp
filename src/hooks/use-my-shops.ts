import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Membership {
  id: string;
  shop_id: string;
  role: "owner" | "waiter";
  accepted_at: string | null;
  invited_phone: string | null;
  is_active: boolean;
  shop: { id: string; shop_name: string; public_menu_slug: string } | null;
}

/**
 * Every membership row visible to the current user (including pending
 * invites that match their phone but where user_id has not yet been
 * linked — those get linked lazily by claimPendingInvites()).
 */
export function useMyShops() {
  return useQuery({
    queryKey: ["my-shops"],
    queryFn: async (): Promise<Membership[]> => {
      const { data, error } = await supabase
        .from("shop_members")
        .select(
          "id, shop_id, role, accepted_at, invited_phone, is_active, shop:shops(id, shop_name, public_menu_slug)",
        )
        .eq("is_active", true);
      if (error) throw error;
      return (data ?? []) as unknown as Membership[];
    },
  });
}

/**
 * Owner may also have created a shop but no membership row yet (edge case
 * if the trigger failed). Not exposed unless needed.
 */

/** Link any pending shop_members rows created against this user's phone. */
export async function claimPendingInvites(phone: string) {
  if (!phone) return;
  const { error } = await supabase
    .from("shop_members")
    .update({ user_id: (await supabase.auth.getUser()).data.user?.id })
    .is("user_id", null)
    .eq("invited_phone", phone);
  if (error) console.warn("claimPendingInvites", error);
}
