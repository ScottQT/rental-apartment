"use client";

import React from "react";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/common/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLandlordProperties } from "@/modules/property/hooks";
import { useCreateRoom, useLandlordRoom, useUpdateRoom } from "@/modules/room/hooks";
import { reverseGeocode } from "@/modules/room/geocode";
import { RoomImageField } from "./room-image-field";
import { RoomMapPicker } from "./room-map-picker";

const DEFAULT_CENTER: [number, number] = [10.7769, 106.7009];

function buildSchema(t: (k: string) => string, mode: "create" | "edit") {
  return z
    .object({
      propertyId: z.string().min(1, t("validation.property")),
      roomNumber: z.string().min(1, t("validation.name")),
      basePrice: z.coerce.number().min(1, t("validation.price")),
      deposit: z.string().optional(),
      maxPeople: z.coerce.number().min(1, t("validation.maxPeople")),
      area: z.string().optional(),
      address:
        mode === "create"
          ? z.string().optional()
          : z.string().min(3, t("validation.address")),
      latitude: z.number().nullable().optional(),
      longitude: z.number().nullable().optional(),
      images: z.array(z.string().min(1)).max(24),
    })
    .superRefine((data, ctx) => {
      if (data.deposit?.trim()) {
        const n = Number(data.deposit);
        if (!Number.isFinite(n) || n < 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("validation.deposit"), path: ["deposit"] });
        }
      }
      if (data.area?.trim()) {
        const n = Number(data.area);
        if (!Number.isFinite(n) || n < 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("validation.area"), path: ["area"] });
        }
      }
    });
}

export type RoomFormProps = {
  mode: "create" | "edit";
  roomId?: string;
  defaultPropertyId?: string;
  className?: string;
  onSuccess?: () => void;
};

function parseDeposit(s?: string) {
  if (!s?.trim()) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

function parseArea(s?: string) {
  if (!s?.trim()) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

export function RoomForm({ mode, roomId, defaultPropertyId, className, onSuccess }: RoomFormProps) {
  const t = useTranslations("RoomForm");
  const tc = useTranslations("Common");
  const schema = React.useMemo(() => buildSchema(t, mode), [t, mode]);
  type FormValues = z.infer<typeof schema>;

  const properties = useLandlordProperties();
  const enabled = mode === "edit" ? Boolean(roomId) : true;
  const roomDetail = useLandlordRoom(mode === "edit" ? roomId : undefined, enabled);
  const createRoom = useCreateRoom();
  const updateRoom = useUpdateRoom(mode === "edit" ? roomId : undefined);

  const [geocodeBusy, setGeocodeBusy] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onSubmit",
    defaultValues: {
      propertyId: defaultPropertyId ?? "",
      roomNumber: "",
      basePrice: 1,
      deposit: "",
      maxPeople: 1,
      area: "",
      address: "",
      latitude: null,
      longitude: null,
      images: [],
    },
  });

  React.useEffect(() => {
    if (defaultPropertyId) form.setValue("propertyId", defaultPropertyId);
  }, [defaultPropertyId, form]);

  React.useEffect(() => {
    if (!roomDetail.data) return;
    const r = roomDetail.data;
    form.reset({
      propertyId: r.property_id,
      roomNumber: r.name,
      basePrice: r.base_price,
      deposit: r.deposit_amount != null ? String(r.deposit_amount) : "",
      maxPeople: r.max_people ?? 1,
      area: r.area != null ? String(r.area) : "",
      address: r.address ?? "",
      latitude: r.latitude ?? null,
      longitude: r.longitude ?? null,
      images: r.images?.length ? r.images : [],
    });
  }, [roomDetail.data, form]);

  const propertyIdWatch = form.watch("propertyId");
  const selectedProperty = (properties.data ?? []).find((p) => p.id === propertyIdWatch);

  const lat = form.watch("latitude");
  const lng = form.watch("longitude");
  const marker =
    lat != null && lng != null && !Number.isNaN(lat) && !Number.isNaN(lng) ? { lat, lng } : null;

  const blockPrice = mode === "edit" && roomDetail.data?.status?.toLowerCase() === "occupied";

  async function onMapPick(latitude: number, longitude: number) {
    form.setValue("latitude", latitude, { shouldValidate: true });
    form.setValue("longitude", longitude, { shouldValidate: true });
    setGeocodeBusy(true);
    try {
      const addr = await reverseGeocode(latitude, longitude);
      if (addr) form.setValue("address", addr, { shouldValidate: true });
    } catch {
      toast.error(t("geocodeFail"));
    } finally {
      setGeocodeBusy(false);
    }
  }

  async function onSubmit(values: FormValues) {
    try {
      const depositAmount = parseDeposit(values.deposit);
      const area = parseArea(values.area);
      if (mode === "create") {
        const prop = (properties.data ?? []).find((p) => p.id === values.propertyId);
        if (!prop?.address?.trim()) {
          toast.error(t("validation.propertyAddressMissing"));
          return;
        }
        await createRoom.mutateAsync({
          propertyId: values.propertyId,
          roomNumber: values.roomNumber,
          basePrice: values.basePrice,
          maxPeople: values.maxPeople,
          area,
          address: prop.address,
          images: values.images,
          depositAmount,
        });
        toast.success(t("toastCreated"));
        form.reset({
          propertyId: values.propertyId,
          roomNumber: "",
          basePrice: 1,
          deposit: "",
          maxPeople: 1,
          area: "",
          address: "",
          latitude: null,
          longitude: null,
          images: [],
        });
      } else {
        if (!roomId) throw new Error("roomId");
        const payload: Parameters<typeof updateRoom.mutateAsync>[0] = {
          name: values.roomNumber,
          address: values.address,
          images: values.images,
          latitude: values.latitude ?? null,
          longitude: values.longitude ?? null,
        };
        if (!blockPrice) payload.basePrice = values.basePrice;
        payload.depositAmount = values.deposit?.trim() ? depositAmount! : null;
        await updateRoom.mutateAsync(payload);
        toast.success(t("toastUpdated"));
      }
      onSuccess?.();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  const busy = createRoom.isPending || updateRoom.isPending;
  const loadingDetail = mode === "edit" && roomDetail.isLoading;

  if (loadingDetail) {
    return (
      <div className={cn("flex justify-center py-8", className)}>
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <form className={cn("space-y-4", className)} onSubmit={form.handleSubmit(onSubmit)}>
      <FormField label={t("property")}>
        <Select {...form.register("propertyId")} disabled={mode === "edit" || busy} className="w-full">
          <option value="">{t("selectProperty")}</option>
          {(properties.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        {form.formState.errors.propertyId && (
          <p className="text-xs text-red-600">{form.formState.errors.propertyId.message}</p>
        )}
      </FormField>

      <FormField label={t("roomName")}>
        <Input placeholder={t("roomNamePh")} {...form.register("roomNumber")} disabled={busy} />
        {form.formState.errors.roomNumber && (
          <p className="text-xs text-red-600">{form.formState.errors.roomNumber.message}</p>
        )}
      </FormField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label={t("price")}>
          <Input type="number" min={1} {...form.register("basePrice", { valueAsNumber: true })} disabled={busy || blockPrice} />
          {blockPrice && <p className="text-xs text-amber-700 dark:text-amber-300">{t("priceLocked")}</p>}
          {form.formState.errors.basePrice && (
            <p className="text-xs text-red-600">{form.formState.errors.basePrice.message}</p>
          )}
        </FormField>
        <FormField label={t("deposit")}>
          <Input type="text" inputMode="decimal" placeholder={t("depositPh")} {...form.register("deposit")} disabled={busy} />
          {form.formState.errors.deposit && (
            <p className="text-xs text-red-600">{form.formState.errors.deposit.message}</p>
          )}
        </FormField>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormField label={t("maxPeople")}>
          <Input type="number" min={1} {...form.register("maxPeople", { valueAsNumber: true })} disabled={busy} />
        </FormField>
        <FormField label={t("area")}>
          <Input type="text" inputMode="numeric" placeholder={t("areaPh")} {...form.register("area")} disabled={busy} />
          {form.formState.errors.area && (
            <p className="text-xs text-red-600">{form.formState.errors.area.message}</p>
          )}
        </FormField>
      </div>

      {mode === "create" ? (
        <div className="rounded-xl border border-border bg-muted-bg/40 px-3 py-3 text-sm">
          <div className="text-xs font-medium text-muted">{t("addressUsesPropertyLabel")}</div>
          <p className="mt-1 text-foreground">{selectedProperty?.address?.trim() ? selectedProperty.address : "—"}</p>
          <p className="mt-2 text-xs text-muted">{t("addressUsesPropertyHint")}</p>
        </div>
      ) : (
        <>
          <FormField label={t("address")}>
            <div className="relative">
              <Input placeholder={t("addressPh")} {...form.register("address")} disabled={busy || geocodeBusy} />
              {geocodeBusy && (
                <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted" />
              )}
            </div>
            {form.formState.errors.address && (
              <p className="text-xs text-red-600">{form.formState.errors.address.message}</p>
            )}
          </FormField>

          <RoomMapPicker
            center={marker ? [marker.lat, marker.lng] : DEFAULT_CENTER}
            marker={marker}
            onPick={onMapPick}
          />
        </>
      )}

      <Controller
        control={form.control}
        name="images"
        render={({ field }) => (
          <RoomImageField
            urls={field.value}
            onChange={field.onChange}
            disabled={busy}
            roomId={mode === "edit" ? roomId : undefined}
          />
        )}
      />

      <Button type="submit" className="w-full md:w-auto" disabled={busy}>
        {busy ? tc("creating") : mode === "create" ? tc("create") : t("save")}
      </Button>
    </form>
  );
}
