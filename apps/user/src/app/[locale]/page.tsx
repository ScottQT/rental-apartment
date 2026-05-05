import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function HomePage() {
  const t = await getTranslations("Home");

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Link
        className="rounded-2xl border bg-white px-4 py-3 text-sm font-medium shadow-sm hover:bg-slate-50"
        href="/dashboard"
      >
        {t("goDashboard")}
      </Link>
    </div>
  );
}
