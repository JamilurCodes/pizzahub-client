import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, ShieldAlert, Store } from "lucide-react";
import { OrderForm } from "@/components/menu/order-form";
import { ApiError, publicApiFetch } from "@/lib/api";
import { auth } from "@/lib/auth";
import { menuImageSrc } from "@/lib/url";
import type { MenuDetailsResponse } from "@/types/menu";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

type MenuDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MenuDetailsPage({ params }: MenuDetailsPageProps) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect(`/sign-in?callbackURL=${encodeURIComponent(`/menu/${id}`)}`);
  }

  if (session.user.isBlocked) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-20">
        <div className="w-full rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <ShieldAlert className="mx-auto size-9 text-red-700" />
          <h1 className="mt-4 text-2xl font-semibold text-red-950">Account access restricted</h1>
          <p className="mt-2 text-sm leading-relaxed text-red-900">This account cannot access protected PizzaHub features. Please contact the platform administrator.</p>
        </div>
      </div>
    );
  }

  let item: MenuDetailsResponse["item"];

  try {
    const result = await publicApiFetch<MenuDetailsResponse>(`/api/menu/${encodeURIComponent(id)}`);
    item = result.item;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      notFound();
    }

    return (
      <div className="mx-auto w-full max-w-5xl flex-1 px-5 py-16 sm:px-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-semibold text-red-950">We could not load this menu item</h1>
          <p className="mt-2 text-sm text-red-900">The menu service may be temporarily unavailable. Please try again.</p>
          <Link href="/menu" className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline">Back to menu</Link>
        </div>
      </div>
    );
  }

  const role = typeof session.user.role === "string" ? session.user.role : "customer";
  const isOwnItem = role === "vendor" && item.vendorId === session.user.id;
  const canOrder = role === "customer" || role === "vendor";

  return (
    <div className="mx-auto w-full max-w-370 flex-1 px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <Link href="/menu" className="inline-flex items-center gap-2 text-sm font-semibold text-foreground/65 transition-colors hover:text-brand">
        <ArrowLeft className="size-4" /> Back to menu
      </Link>

      <div className="mt-7 grid gap-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)] lg:gap-12">
        <div>
          <div className="relative aspect-5/4 overflow-hidden rounded-3xl bg-secondary">
            <Image
              src={menuImageSrc(item.images[0])}
              alt={item.itemName}
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
          </div>
          {item.images.length > 1 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {item.images.slice(1).map((image, index) => (
                <div key={`${image}-${index}`} className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
                  <Image src={menuImageSrc(image)} alt={`${item.itemName} photo ${index + 2}`} fill sizes="160px" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:pt-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">{item.category}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">{item.itemName}</h1>
          <p className="mt-4 text-2xl font-bold text-brand">{currency.format(item.price)}</p>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">{item.description}</p>

          <div className="mt-6 space-y-3 rounded-2xl border border-black/6 bg-card p-4">
            <div className="flex items-start gap-3">
              <Store className="mt-0.5 size-4 shrink-0 text-brand" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Restaurant</p>
                <p className="mt-1 text-sm font-semibold text-foreground">{item.vendor?.name ?? "Local restaurant"}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Location</p>
                <p className="mt-1 text-sm font-semibold text-foreground">{item.location}</p>
              </div>
            </div>
          </div>

          <section className="mt-7 rounded-2xl border border-black/8 bg-card p-5 sm:p-6">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">Place your order</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Choose a delivery date and tell the restaurant where to bring your order.</p>

            {isOwnItem ? (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">You cannot place an order for a menu item published by your own restaurant.</p>
            ) : canOrder ? (
              <div className="mt-5"><OrderForm itemId={item.id} /></div>
            ) : (
              <p className="mt-5 rounded-xl bg-muted p-4 text-sm text-muted-foreground">Administrator accounts cannot place customer orders.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
