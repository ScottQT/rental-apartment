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
import { Select } from "@/components/ui/select";
import { useRegister } from "@/modules/auth/hooks";
import { LocaleSwitcher } from "@/components/locale-switcher";

export default function RegisterPage() {
  const router = useRouter();
  const registerMutation = useRegister();
  const t = useTranslations("Auth.register");
  const validationMsg = t("validationEmailOrPhone");

  const schema = React.useMemo(
    () =>
      z
        .object({
          email: z.string().email().optional().or(z.literal("")),
          phone: z.string().optional().or(z.literal("")),
          password: z.string().min(6),
          role: z.enum(["TENANT", "LANDLORD"]),
        })
        .refine((v) => Boolean(v.email) || Boolean(v.phone), {
          message: validationMsg,
          path: ["email"],
        }),
    [validationMsg],
  );

  type FormValues = z.infer<typeof schema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", phone: "", password: "", role: "TENANT" },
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
              registerMutation.mutate(
                {
                  email: values.email || undefined,
                  phone: values.phone || undefined,
                  password: values.password,
                  role: values.role,
                },
                {
                  onSuccess: () => {
                    toast.success(t("toastOk"));
                    router.push("/login");
                  },
                  onError: (e) => toast.error(e.message),
                },
              ),
            )}
          >
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600">{t("role")}</div>
              <Select {...form.register("role")}>
                <option value="TENANT">{t("tenant")}</option>
                <option value="LANDLORD">{t("landlord")}</option>
              </Select>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600">{t("emailOptional")}</div>
              <Input {...form.register("email")} placeholder={t("placeholderEmail")} />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600">{t("phoneOptional")}</div>
              <Input {...form.register("phone")} placeholder="090..." />
            </div>

            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-600">{t("password")}</div>
              <Input type="password" {...form.register("password")} placeholder="••••••••" />
            </div>

            <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
              {registerMutation.isPending ? t("submitting") : t("submit")}
            </Button>
            <Link className="block text-center text-sm text-blue-600 underline" href="/login">
              {t("toLogin")}
            </Link>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
