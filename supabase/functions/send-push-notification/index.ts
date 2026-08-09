// Supabase Edge Function: send-push-notification
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const ONESIGNAL_APP_ID = Deno.env.get("ONESIGNAL_APP_ID") || "d29f8f2b-8a8b-4c5e-990a-112233445566";
const ONESIGNAL_REST_API_KEY = Deno.env.get("ONESIGNAL_REST_API_KEY") || "";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { articleId, title, excerpt, imageUrl, targetUrl } = await req.json();

    if (!articleId || !title) {
      return new Response(
        JSON.stringify({ success: false, error: "articleId and title are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!ONESIGNAL_REST_API_KEY) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "ONESIGNAL_REST_API_KEY environment variable is not configured in Supabase Secrets.",
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const payload = {
      app_id: ONESIGNAL_APP_ID,
      headings: { en: title, mr: title },
      contents: { en: excerpt || title, mr: excerpt || title },
      url: targetUrl || `https://nirbhidvichar.com/#/article/${articleId}`,
      chrome_web_image: imageUrl || "https://nirbhidvichar.com/images/logo.png",
      big_picture: imageUrl || undefined,
      chrome_web_icon: "https://nirbhidvichar.com/images/logo.png",
      included_segments: ["Subscribed Users", "All"],
    };

    const res = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Authorization": `Basic ${ONESIGNAL_REST_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (res.ok && !data.errors) {
      return new Response(
        JSON.stringify({ success: true, data }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      return new Response(
        JSON.stringify({ success: false, error: data.errors?.[0] || "Failed to send notification" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error: any) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
