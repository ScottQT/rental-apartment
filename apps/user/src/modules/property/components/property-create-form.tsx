"use client";

import React from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { FormField } from "@/components/common/form-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateProperty } from "@/modules/property/hooks";
import { reverseGeocode } from "@/modules/room/geocode";
import { RoomMapPicker } from "@/modules/room/components/room-map-picker";

const DEFAULT_CENTER: [number, number] = [10.7769, 106.7009];

const schema = z.object({
  name: z.string().min(2),
  address: z.string().min(5),
});

type Values = z.infer<typeof schema>;

export function PropertyCreateForm() {
  const t = useTranslations("LandlordManage");
  const tc = useTranslations("Common");
  const createProperty = useCreateProperty();
  const [geocodeBusy, setGeocodeBusy] = React.useState(false);
  const [mapPin, setMapPin] = React.useState<{ lat: number; lng: number } | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", address: "" },
  });

  const marker = mapPin;

  async function onMapPick(lat: number, lng: number) {
    setMapPin({ lat, lng });
    setGeocodeBusy(true);
    try {
      const addr = await reverseGeocode(lat, lng);
      if (addr) form.setValue("address", addr, { shouldValidate: true });
      else toast.error(t("geocodeFail"));
    } catch {
      toast.error(t("geocodeFail"));
    } finally {
      setGeocodeBusy(false);
    }
  }

  return (
    <form
      className="space-y-3"
      onSubmit={form.handleSubmit((values) =>
        createProperty.mutate(values, {
          onSuccess: () => {
            toast.success(t("toastPropertyCreated"));
            form.reset();
            setMapPin(null);
          },
          onError: (e) => toast.error(e.message),
        }),
      )}
    >
      <FormField label={t("propertyName")}>
        <Input placeholder={t("propertyName")} {...form.register("name")} disabled={createProperty.isPending} />
        {form.formState.errors.name && (
          <p className="text-xs text-red-600">{form.formState.errors.name.message}</p>
        )}
      </FormField>

      <FormField label={t("address")}>
        <div className="relative">
          <Input
            placeholder={t("addressInputOrMap")}
            {...form.register("address")}
            disabled={createProperty.isPending || geocodeBusy}
          />
          {geocodeBusy && (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted" />
          )}
        </div>
        <p className="text-xs text-muted">{t("addressMapOrTypeHint")}</p>
        {form.formState.errors.address && (
          <p className="text-xs text-red-600">{form.formState.errors.address.message}</p>
        )}
      </FormField>

      <RoomMapPicker
        mapHint={t("propertyMapHint")}
        center={marker ? [marker.lat, marker.lng] : DEFAULT_CENTER}
        marker={marker}
        onPick={onMapPick}
      />

      <Button className="w-full md:w-auto" type="submit" disabled={createProperty.isPending}>
        {createProperty.isPending ? tc("creating") : tc("create")}
      </Button>
    </form>
  );
}
