import { supabase } from "@/lib/supabase";

export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return Response.json({ error: "Invalid offer ID" }, { status: 400 });
  if (!supabase) return Response.json({ error: "Supabase not configured", mode: "mock" }, { status: 503 });
  const { data, error } = await supabase.rpc("accept_offer", { p_offer_id: id });
  if (error || !data || (Array.isArray(data) && data.length === 0)) return Response.json({ error: "Unable to accept offer" }, { status: 503 });
  return Response.json({ result: data });
}
