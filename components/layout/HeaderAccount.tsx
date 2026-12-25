import { getCurrentUser } from "@/lib/supabase-server";
import { CallToAction } from "@/components/homepage/CallToAction";
import { AccountMenu } from "./AccountMenu";

export async function HeaderAccount(): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  if (!user) {
    return <CallToAction href="/login" placement="header" />;
  }

  const { avatar_url, picture, full_name, name } = user.user_metadata;
  const photo = [avatar_url, picture].find(
    (value): value is string => typeof value === "string" && value.startsWith("https://") && URL.canParse(value),
  );
  const label = [full_name, name, user.email].find(
    (value): value is string => typeof value === "string" && !!value.trim(),
  );
  return <AccountMenu photo={photo} initial={Array.from(label?.trim() || "U")[0].toUpperCase()} />;
}
