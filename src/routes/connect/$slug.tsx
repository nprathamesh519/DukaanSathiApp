import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Instagram, Facebook, Globe, Store, QrCode } from "lucide-react";
import { formatINR } from "@/lib/format";

export const Route = createFileRoute("/connect/$slug")({
  component: ConnectPage,
});

function ConnectPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch() as { bill?: string };
  const billAmount = search.bill ? parseFloat(search.bill) : 0;

  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadShop() {
      // Slug could be actual string slug or uuid
      const { data, error } = await supabase
        .from("shops")
        .select("*")
        .or(`public_menu_slug.eq.${slug},id.eq.${slug}`)
        .single();
      
      if (data) setShop(data);
      setLoading(false);
    }
    loadShop();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 text-center">
        <h1 className="text-xl font-bold text-zinc-800">Shop not found</h1>
      </div>
    );
  }

  // Construct UPI URI if upi_id is present
  const upiUri = shop.upi_id 
    ? `upi://pay?pa=${shop.upi_id}&pn=${encodeURIComponent(shop.shop_name)}${billAmount > 0 ? `&am=${billAmount.toFixed(2)}` : ''}&cu=INR`
    : null;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center py-12 px-4 selection:bg-primary/20">
      <div className="w-full max-w-sm space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Header Profile */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="h-24 w-24 bg-white rounded-full shadow-xl flex items-center justify-center border border-zinc-100 relative overflow-hidden">
             <Store className="h-10 w-10 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-zinc-900 tracking-tight">{shop.shop_name}</h1>
            <p className="text-sm text-zinc-500 mt-1 font-medium px-4">
              {shop.address || "Thank you for visiting us!"}
            </p>
          </div>
        </div>

        {/* Action Links */}
        <div className="space-y-4 w-full">
          
          {upiUri && (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100 text-center space-y-4 mb-8 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
              <h2 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Digital Payment</h2>
              {billAmount > 0 && (
                <div className="text-4xl font-black text-zinc-900 tracking-tighter">
                  {formatINR(billAmount)}
                </div>
              )}
              <a
                href={upiUri}
                className="w-full h-14 bg-primary text-white rounded-2xl flex items-center justify-center gap-3 font-bold text-lg shadow-lg shadow-primary/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <QrCode className="h-5 w-5" />
                Pay via UPI App
              </a>
            </div>
          )}

          {shop.social_instagram && (
            <a
              href={shop.social_instagram}
              target="_blank"
              rel="noreferrer"
              className="w-full h-14 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-2xl flex items-center px-6 gap-4 transition-all hover:scale-[1.02] shadow-sm group"
            >
              <div className="bg-gradient-to-tr from-yellow-400 via-rose-500 to-purple-600 p-2 rounded-xl group-hover:scale-110 transition-transform">
                <Instagram className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-zinc-800 text-sm">Follow on Instagram</span>
            </a>
          )}

          {shop.social_facebook && (
            <a
              href={shop.social_facebook}
              target="_blank"
              rel="noreferrer"
              className="w-full h-14 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-2xl flex items-center px-6 gap-4 transition-all hover:scale-[1.02] shadow-sm group"
            >
              <div className="bg-blue-600 p-2 rounded-xl group-hover:scale-110 transition-transform">
                <Facebook className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-zinc-800 text-sm">Like our Facebook Page</span>
            </a>
          )}

          {shop.social_website && (
            <a
              href={shop.social_website}
              target="_blank"
              rel="noreferrer"
              className="w-full h-14 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-2xl flex items-center px-6 gap-4 transition-all hover:scale-[1.02] shadow-sm group"
            >
              <div className="bg-zinc-800 p-2 rounded-xl group-hover:scale-110 transition-transform">
                <Globe className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-zinc-800 text-sm">Visit our Website</span>
            </a>
          )}
          
        </div>
        
        {/* Footer */}
        <div className="text-center pt-8">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
            Powered by DukaanSathi
          </p>
        </div>

      </div>
    </div>
  );
}
