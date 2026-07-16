//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-Ft7PXZIG.js
var manifest = { "8fe94220408344150894423ea533c05bbeffc3ad45b48b6b41c948ebbd4a7ec5": {
	functionName: "createConfirmedEmailUser_createServerFn_handler",
	importer: () => import("./_ssr/auth.functions-BalIW-Ck.mjs")
} };
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ?? await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
