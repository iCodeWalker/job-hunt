import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { profileDraft } from "@/lib/profile";
import { createSupabaseServer, getCurrentUser } from "@/lib/supabase-server";

export const metadata = { title: "Profile | JobHunt" };

async function AuthenticatedProfile(): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  let profile;
  try {
    const db = await createSupabaseServer(true);
    const { data, error } = await db.from("profiles").select("*").eq("id", user.id).single();
    if (error) throw error;
    profile = { initial: profileDraft(data), hasResume: !!data.resume_pdf_path, hasGenerated: !!data.generated_resume_pdf_path };
  } catch {
    return (
      <main className="mx-auto p-8 text-center">
        <p role="alert">We couldn’t load your profile. Refresh the page to try again.</p>
      </main>
    );
  }
  return <ProfileForm key={user.id} owner={user.id} email={user.email ?? ""} {...profile} />;
}

export default function ProfilePage(): React.JSX.Element {
  return (
    <Suspense fallback={<p className="py-8 text-center text-sm">Loading profile...</p>}>
      <AuthenticatedProfile />
    </Suspense>
  );
}
