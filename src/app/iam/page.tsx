import { redirect } from "next/navigation";

/** Legacy path → GlassDeckID portal */
export default function LegacyIamRedirect() {
  redirect("/gdid");
}
