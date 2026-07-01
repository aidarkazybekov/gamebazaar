import Link from "next/link";
import { CATEGORY_LABELS, type Listing } from "@/lib/api";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="block rounded-xl border border-white/10 bg-white/[0.03] p-4 hover:border-emerald-400/50 hover:bg-white/[0.05] transition"
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-300">
          {CATEGORY_LABELS[listing.category]}
        </span>
        <span className="text-xs text-white/40">{listing.game}</span>
      </div>
      <h3 className="font-medium leading-snug line-clamp-2 min-h-[2.6em]">
        {listing.title}
      </h3>
      <div className="mt-3 flex items-end justify-between">
        <div>
          <div className="text-lg font-semibold text-emerald-400">
            {listing.price.toFixed(2)} {listing.currency}
          </div>
          <div className="text-xs text-white/40">
            в наличии: {listing.stock}
          </div>
        </div>
        <div className="text-right text-xs text-white/60">
          <div>{listing.seller.displayName}</div>
          <div className="text-amber-400">★ {listing.seller.rating.toFixed(1)}</div>
        </div>
      </div>
    </Link>
  );
}
