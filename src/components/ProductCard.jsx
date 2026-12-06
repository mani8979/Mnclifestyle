'use client';
import React from 'react';
import Image from 'next/image';
import { Link } from '@/lib/router-bridge';
import { formatINR, calculateDiscountPercent } from '../utils/currency';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { slugify } from '../data/products';
import { getSafeImageSrc, shouldUnoptimizeImage } from '../utils/image';
import { getProductDisplaySwatches } from '../utils/colors';
import ShareProductButton from './ShareProductButton';

export default function ProductCard({ product, index }) {
  // Subtle stagger based on grid position (0ms, 80ms, 160ms, 240ms)
  const staggerDelay = typeof index === 'number' ? (index % 4) * 80 : 0;

  const { ref, isVisible, style: revealStyle } = useScrollReveal({
    threshold: 0.08,
    rootMargin: '0px 0px -30px 0px',
    delay: staggerDelay,
    duration: 700,
    distance: 20,
    once: true,
  });

  const sellingPrice = Number(product.price);
  const mrpPrice = Number(product.originalPrice);
  const hasMrp =
    Number.isFinite(sellingPrice) &&
    sellingPrice > 0 &&
    Number.isFinite(mrpPrice) &&
    mrpPrice > sellingPrice;
  const savingsAmount = hasMrp
    ? Math.round((mrpPrice - sellingPrice) * 100) / 100
    : 0;
  const hasDiscount = hasMrp && savingsAmount > 0;
  const discountPercent = hasDiscount
    ? calculateDiscountPercent(sellingPrice, mrpPrice)
    : 0;

  const productSlug = product.slug || slugify(product.name);
  const cardImageSrc = getSafeImageSrc(product.images?.[0]);
  const displaySwatches = getProductDisplaySwatches(product);
  const normalizedName = String(product.name || '').trim().toLowerCase();
  const normalizedDesc = String(product.shortDescription || '').trim().toLowerCase();
  const hasDistinctDescription = Boolean(normalizedDesc && normalizedDesc !== normalizedName);

  return (
    <Link
      ref={ref}
      to={`/product/${productSlug}`}
      style={revealStyle}
      data-revealed={isVisible}
      aria-label={`View details of ${product.name}`}
      className={`group relative flex flex-col min-w-0 bg-white rounded-2xl overflow-hidden border border-[#E9D8C5] shadow-2xs hover:shadow-luxury hover:border-[#D69A4B]/60 active:scale-[0.98] transition-all duration-300 h-full cursor-pointer ${isVisible ? 'is-revealed' : 'is-hidden'
        }`}
    >
      {/* 1. Product Image: 16:10 edge-to-edge fill with zero white letterbox space */}
      <div className="relative aspect-[16/10] w-full bg-[#F8F0E8]/40 overflow-hidden border-b border-[#E9D8C5]/60 rounded-t-2xl">
        <Image
          src={cardImageSrc}
          alt={product.name}
          fill
          loading="lazy"
          unoptimized={shouldUnoptimizeImage(cardImageSrc)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Quick Share Action Button */}
        <div className="absolute top-2 right-2 z-10 opacity-80 group-hover:opacity-100 transition-opacity">
          <ShareProductButton product={product} variant="card" />
        </div>

        {/* Mobile Badge Overlay (Bottom-Right, high-contrast readable pill) */}
        {product.badge && (
          <span className="sm:hidden absolute bottom-2 right-2 z-10 text-[11px] font-semibold uppercase tracking-wide text-white bg-[#855214] px-2.5 py-0.5 rounded-md shadow-xs max-w-[calc(100%-16px)] whitespace-nowrap truncate">
            {product.badge}
          </span>
        )}
      </div>

      {/* Product Information Container */}
      <div className="p-3 sm:p-4 lg:p-5 flex-1 flex flex-col justify-between min-w-0">
        <div>
          {/* Desktop 2-badge / category row (hidden on mobile) */}
          <div className="hidden sm:flex items-center justify-between gap-1.5 mb-1.5">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#855214] truncate">
              {product.categoryLabel || product.category}
            </span>
            {product.badge && (
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#665E57] bg-[#F8F0E8] px-2 py-0.5 rounded border border-[#E9D8C5]/80 shrink-0">
                {product.badge}
              </span>
            )}
          </div>

          {/* Mobile Category */}
          <div className="sm:hidden mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold text-[#855214] block truncate">
              {product.categoryLabel || product.category}
            </span>
          </div>

          {/* Product Name — Scoped Modern Luxury: Clean scannable Inter 600 on cards */}
          <h3 className="font-sans text-[14.5px] min-[375px]:text-[15px] sm:text-[15px] lg:text-base font-semibold text-[#211A15] leading-[1.38] tracking-normal group-hover:text-[#855214] transition-colors line-clamp-2 sm:min-h-[2.76em]">
            {product.name}
          </h3>

          {/* Short Product Description — Shown on sm+ only when genuinely distinct from title */}
          {hasDistinctDescription && (
            <p className="hidden sm:block text-xs sm:text-[13px] text-[#665E57] line-clamp-2 leading-[1.5] mt-1.5 font-sans">
              {product.shortDescription}
            </p>
          )}

          {/* Available Finishes */}
          <div className="min-h-[22px] sm:min-h-[28px] flex items-center gap-1.5 my-1.5 sm:my-2">
            {displaySwatches.length > 0 ? (
              <>
                <span className="hidden sm:inline-block text-xs text-[#665E57] font-medium">
                  {Array.isArray(product.colorVariants) && product.colorVariants.length > 1
                    ? 'Colours:'
                    : 'Finishes:'}
                </span>
                <div className="flex items-center gap-1">
                  {displaySwatches.slice(0, 4).map((color) => (
                    <span
                      key={color.name}
                      title={color.name}
                      className="w-3 h-3 rounded-full border border-black/15 shadow-2xs inline-block shrink-0"
                      style={{ backgroundColor: color.hex }}
                    />
                  ))}
                  {displaySwatches.length > 4 && (
                    <span className="text-xs text-[#665E57] font-medium leading-none pl-0.5">
                      +{displaySwatches.length - 4}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <span className="text-xs text-[#665E57] truncate pr-1">
                {product.materials?.[0] || 'Handcrafted Timber'}
              </span>
            )}
          </div>
        </div>

        {/* Bottom Section: Price & CTA (pinned to bottom with mt-auto) */}
        <div className="mt-auto pt-2 sm:pt-3.5 border-t border-[#E9D8C5]/60 sm:border-[#E9D8C5]/70">
          <div className="space-y-1">
            <span className="hidden sm:block text-xs uppercase tracking-wider text-[#665E57] font-medium">
              Selling Price
            </span>

            {/* Selling Price (prominent) + MRP struck-through + Discount */}
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
              <span className="text-base sm:text-xl lg:text-[22px] font-bold text-[#211710] font-sans tabular-nums tracking-tight leading-none">
                {formatINR(product.price)}
              </span>
              {hasMrp && (
                <span className="text-xs text-[#6B6056] line-through font-sans tabular-nums font-normal">
                  MRP {formatINR(mrpPrice)}
                </span>
              )}
              {hasDiscount && discountPercent > 0 && (
                <span className="sm:hidden text-xs font-semibold text-emerald-800 font-sans">
                  ({discountPercent}% Off)
                </span>
              )}
            </div>

            {/* Desktop You Save Label */}
            <div className="hidden sm:flex min-h-[24px] items-center pt-0.5">
              {hasDiscount ? (
                <span className="inline-block text-xs font-sans font-medium text-emerald-800 bg-emerald-50/90 border border-emerald-200/80 px-2 py-0.5 rounded truncate max-w-full">
                  Save {formatINR(savingsAmount)}{discountPercent > 0 ? ` (${discountPercent}% OFF)` : ''}
                </span>
              ) : (
                <span className="text-xs text-[#665E57] font-sans">
                  Direct Concierge Pricing
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
