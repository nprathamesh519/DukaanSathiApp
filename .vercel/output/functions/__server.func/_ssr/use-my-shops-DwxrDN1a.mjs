import { t as useQuery } from "../_libs/react+tanstack__react-query.mjs";
import { t as supabase } from "./client-CM8CdaZw.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-my-shops-DwxrDN1a.js
/**
* Every membership row visible to the current user (including pending
* invites that match their phone but where user_id has not yet been
* linked — those get linked lazily by claimPendingInvites()).
*/
function useMyShops() {
	return useQuery({
		queryKey: ["my-shops"],
		queryFn: async () => {
			const { data, error } = await supabase.from("shop_members").select("id, shop_id, role, accepted_at, invited_phone, is_active, shop:shops(id, shop_name, public_menu_slug)").eq("is_active", true);
			if (error) throw error;
			return data ?? [];
		}
	});
}
/**
* Owner may also have created a shop but no membership row yet (edge case
* if the trigger failed). Not exposed unless needed.
*/
/** Link any pending shop_members rows created against this user's phone. */
async function claimPendingInvites(phone) {
	if (!phone) return;
	const { error } = await supabase.from("shop_members").update({ user_id: (await supabase.auth.getUser()).data.user?.id }).is("user_id", null).eq("invited_phone", phone);
	if (error) console.warn("claimPendingInvites", error);
}
//#endregion
export { useMyShops as n, claimPendingInvites as t };
