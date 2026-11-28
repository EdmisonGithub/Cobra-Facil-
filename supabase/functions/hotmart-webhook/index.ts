import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const ATIVAR = ["PURCHASE_APPROVED", "PURCHASE_COMPLETE"];
const DESATIVAR = ["PURCHASE_CANCELED", "PURCHASE_REFUNDED", "PURCHASE_CHARGEBACK", "PURCHASE_EXPIRED", "SUBSCRIPTION_CANCELLATION"];

Deno.serve(async (req) => {
  if (req.headers.get("x-hotmart-hottok") !== Deno.env.get("HOTMART_HOTTOK")) {
    return new Response("unauthorized", { status: 401 });
  }
  const body = await req.json();
  const ev: string = body.event ?? "";
  const email = String(body.data?.buyer?.email ?? body.data?.subscriber?.email ?? "").toLowerCase();
  const status = ATIVAR.includes(ev) ? "active" : DESATIVAR.includes(ev) ? "inactive" : null;
  if (!email || !status) return new Response("ignorado", { status: 200 });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await sb.from("subscriptions").upsert({ email, status, raw_event: ev, updated_at: new Date().toISOString() });
  return new Response(error ? error.message : "ok", { status: error ? 500 : 200 });
});
