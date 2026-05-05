"use client";

import React from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin } from "@/modules/auth/hooks";
import { LocaleSwitcher } from "@/components/locale-switcher";

const schema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const t = useTranslations("Auth.login");
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "" },
  });

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative">
      <div className="absolute right-4 top-4">
        <LocaleSwitcher />
      </div>
      <Card className="w-full max-w-md">
        <CardHeader title={t("title")} />
        <CardContent>
          <form
            className="space-y-3"
            onSubmit={form.handleSubmit((values) =>
              login.mutate(values, {
                onSuccess: (data) => {
                  toast.success(t("toastOk"));
                  const url = new URL(window.location.href);
                  const next = url.searchParams.get("next");
                  const decodedNext = next ? decodeURIComponent(next) : null;
                  if (data.user.role === "ADMIN") {
                    router.push(decodedNext && decodedNext.startsWith("/admin") ? decodedNext : "/admin");
                    return;
                  }
                  router.push(decodedNext ?? "/dashboard");
                },
                onError: (e) => toast.error(e.message),
              }),
            )}
          >
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600">{t("identifier")}</div>
              <Input {...form.register("identifier")} placeholder={t("placeholderEmail")} />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600">{t("password")}</div>
              <Input type="password" {...form.register("password")} placeholder="••••••••" />
            </div>
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? t("submitting") : t("submit")}
            </Button>
            <Link className="block text-center text-sm text-blue-600 underline" href="/register">
              {t("toRegister")}
            </Link>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
