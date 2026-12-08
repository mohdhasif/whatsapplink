"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/supabase";

// Cik Na masukkan kod dari chat + nombor pelanggan → padankan dengan klik
export async function matchLead(formData: FormData) {
  const ref = String(formData.get("ref") || "").trim().toUpperCase();
  const phone = String(formData.get("phone") || "").replace(/[^\d+]/g, "");
  const note = String(formData.get("note") || "").trim().slice(0, 300);
  if (!ref) return;

  const { error } = await db()
    .from("clicks")
    .update({ lead_phone: phone || null, lead_note: note || null, matched_at: new Date().toISOString() })
    .eq("ref", ref);
  if (error) console.error("matchLead gagal:", error.message);
  revalidatePath("/dashboard");
}
