"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { ApiError, apiFetch } from "@/lib/api";

function getTomorrowDate() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type OrderFormProps = {
  itemId: string;
};

type CreateOrderResponse = {
  order: {
    id: string;
    status: "pending";
  };
};

export function OrderForm({ itemId }: OrderFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [minimumDate] = useState(getTomorrowDate);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const deliveryDate = String(data.get("deliveryDate") ?? "");
    const deliveryAddress = String(data.get("deliveryAddress") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!deliveryDate || !deliveryAddress) {
      toast.add({
        type: "error",
        title: "Complete the required fields",
        description: "Choose a delivery date and enter your delivery address.",
      });
      return;
    }

    const deliveryDateAtNoon = new Date(`${deliveryDate}T12:00:00`);
    if (Number.isNaN(deliveryDateAtNoon.getTime()) || deliveryDateAtNoon.getTime() <= Date.now()) {
      toast.add({
        type: "error",
        title: "Choose a future delivery date",
        description: "Your delivery date must be in the future.",
      });
      return;
    }

    setSubmitting(true);

    try {
      const result = await apiFetch<CreateOrderResponse>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          itemId,
          deliveryDate: deliveryDateAtNoon.toISOString(),
          deliveryAddress,
          message: message || undefined,
        }),
      });

      setOrderId(result.order.id);
      form.reset();
      toast.add({
        type: "success",
        title: "Order request submitted",
        description: "Your order is pending restaurant confirmation.",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not place your order",
        description: error instanceof ApiError
          ? error.message
          : "Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (orderId) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-700" />
          <div>
            <h3 className="font-semibold text-green-950">Your order request is in</h3>
            <p className="mt-1 text-sm leading-relaxed text-green-900">
              The restaurant needs to accept it before it is confirmed. Your order reference is <span className="font-semibold">{orderId}</span>.
            </p>
            <button type="button" onClick={() => setOrderId(null)} className="mt-3 text-sm font-semibold text-green-900 underline underline-offset-4">Place another order</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-foreground">Delivery date *</span>
        <input
          type="date"
          name="deliveryDate"
          min={minimumDate}
          required
          className="h-12 w-full rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-brand focus:ring-3 focus:ring-brand/10"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-foreground">Delivery address *</span>
        <textarea
          name="deliveryAddress"
          required
          minLength={10}
          maxLength={300}
          rows={3}
          placeholder="House, road, area, city..."
          className="w-full resize-y rounded-xl border border-input bg-card px-3 py-3 text-sm outline-none placeholder:text-muted-foreground/70 focus:border-brand focus:ring-3 focus:ring-brand/10"
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-foreground">Additional instructions <span className="font-normal text-muted-foreground">(optional)</span></span>
        <textarea
          name="message"
          maxLength={500}
          rows={2}
          placeholder="Any delivery notes or special instructions?"
          className="w-full resize-y rounded-xl border border-input bg-card px-3 py-3 text-sm outline-none placeholder:text-muted-foreground/70 focus:border-brand focus:ring-3 focus:ring-brand/10"
        />
      </label>

      <button type="submit" disabled={submitting} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60">
        {submitting && <LoaderCircle className="size-4 animate-spin" />}
        {submitting ? "Submitting order..." : "Place order request"}
      </button>
      <p className="text-xs leading-relaxed text-muted-foreground">
        No payment is collected here. The restaurant will review your request and update its status.
      </p>
    </form>
  );
}
