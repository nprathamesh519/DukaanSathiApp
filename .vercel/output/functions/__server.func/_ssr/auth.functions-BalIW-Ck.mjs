import { c as createServerFn, i as TSS_SERVER_FUNCTION } from "./createServerFn-CIHAFgYl.mjs";
import { n as stringType, t as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth.functions-BalIW-Ck.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var emailPasswordSchema = objectType({
	email: stringType().trim().email().max(254),
	password: stringType().min(6).max(72)
});
var createConfirmedEmailUser_createServerFn_handler = createServerRpc({
	id: "8fe94220408344150894423ea533c05bbeffc3ad45b48b6b41c948ebbd4a7ec5",
	name: "createConfirmedEmailUser",
	filename: "src/lib/auth.functions.ts"
}, (opts) => createConfirmedEmailUser.__executeServer(opts));
var createConfirmedEmailUser = createServerFn({ method: "POST" }).validator((data) => emailPasswordSchema.parse(data)).handler(createConfirmedEmailUser_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-Bw6iWMJ-.mjs");
	const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
		email: data.email,
		password: data.password,
		email_confirm: true
	});
	if (error) return {
		ok: false,
		message: error.message
	};
	return {
		ok: true,
		userId: created.user.id
	};
});
//#endregion
export { createConfirmedEmailUser_createServerFn_handler };
