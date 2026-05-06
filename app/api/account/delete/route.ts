import { NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export async function DELETE() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const service = createServiceClient();

  // Fetch profile to get Stripe subscription ID before deleting
  const { data: profile } = await service
    .from("profiles")
    .select("subscription_id, stripe_customer_id")
    .eq("id", user.id)
    .single();

  // Cancel active Stripe subscription so user isn't charged again
  if (profile?.subscription_id) {
    try {
      await stripe.subscriptions.cancel(profile.subscription_id);
    } catch (err) {
      // Log but don't block deletion — subscription may already be cancelled
      console.error("Stripe subscription cancel failed:", err);
    }
  }

  // Delete user data and auth account
  await service.from("profiles").delete().eq("id", user.id);
  await service.auth.admin.deleteUser(user.id);

  return NextResponse.json({ success: true });
}
