import { f as lazyRouteComponent, p as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_slug-Cfs883xm.js
var $$splitComponentImporter = () => import("./_slug-NALoEIjg.mjs");
var Route = createFileRoute("/menu/$slug")({
	ssr: false,
	head: ({ params }) => ({ meta: [
		{ title: `${params.slug} — Menu` },
		{
			name: "description",
			content: `Menu — powered by DukaanSathi`
		},
		{
			name: "robots",
			content: "index,follow"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
