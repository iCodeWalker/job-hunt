"use server";

import { revalidatePath } from "next/cache";
import { captureServerEvent } from "@/lib/posthog-server";
import { profileDraft, profileSchema, profileUpdate, type ProfileDraft } from "@/lib/profile";
import { createSupabaseServer } from "@/lib/supabase-server";

type Result = { success: true; data: ProfileDraft } | { success: false; error: string };

export async function saveProfile(owner: string, input: unknown): Promise<Result> {
  try {
    const db = await createSupabaseServer();
    const {
      data: { user },
      error: authError,
    } = await db.auth.getUser();
    if (authError || !user || owner !== user.id)
      return { success: false, error: "Your session changed. Sign in again before saving." };
    const draft = profileSchema.safeParse(input);
    if (!draft.success) {
      const issue = draft.error.issues[0];
      const field = String(issue.path[0] ?? "profile");
      return { success: false, error: "Check " + field + " — " + issue.message };
    }
    const { data, error } = await db
      .from("profiles")
      .update(profileUpdate(draft.data, user.email ?? ""))
      .eq("id", user.id)
      .select("*")
      .single();
    if (error) throw error;
    // The database stamps both fields with the same instant on the first complete save.
    if (data.is_complete && data.first_completed_at === data.updated_at) {
      await captureServerEvent({ event: "profile_completed", distinctId: user.id });
    }
    revalidatePath("/profile");
    return { success: true, data: profileDraft(data) };
  } catch {
    return {
      success: false,
      error: "Couldn’t save your profile. Your edits are still here. Please try again.",
    };
  }
}
