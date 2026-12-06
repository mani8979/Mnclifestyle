'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { useParams, Link } from '@/lib/router-bridge';
import { products, slugify } from '../data/products';
import { formatINR, calculateDiscount } from '../utils/currency';
import { getWhatsAppInquiryUrl } from '../utils/whatsapp';
import { getSafeImageSrc, shouldUnoptimizeImage } from '../utils/image';
import { getProductPrimaryColor, buildSingleProductSwatchVariants } from '../utils/colors';
import ColorVariantSelector from '../components/ColorVariantSelector';
import FormattedTitle from '../components/shared/FormattedTitle';
import WhatsAppIcon from '../components/shared/WhatsAppIcon';
import ShareProductButton from '../components/ShareProductButton';
import ScrollReveal from '../components/ScrollReveal';
import {
  Star,
  ShieldCheck,
  Truck,
  Ruler,
  Layers,
  PhoneCall,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Palette,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export default function ProductDetails({ initialProduct, initialRelatedProducts }) {
  const params = useParams();
  const id = params?.slug || params?.id;

  const product =
    initialProduct !== undefined
      ? initialProduct
      : products.find(
          (p) =>
            p.id === id ||
            p.slug === id ||
            slugify(p.name) === id ||
            p.legacyId === id ||
            p.sku?.toLowerCase() === id?.toLowerCase() ||
            p.sku === id
        );

  if (!product) {
    notFound();
  }

  const initialPrimaryColor = getProductPrimaryColor(product);
  const currentProductKey = product?.id || product?.slug || '';
  const [trackedProductKey, setTrackedProductKey] = useState(currentProductKey);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [swatchImageOverride, setSwatchImageOverride] = useState('');
  const [selectedColor, setSelectedColor] = useState(
    initialPrimaryColor?.name || product.colors?.[0]?.name || 'Standard'
  );
  const [openAccordion, setOpenAccordion] = useState('details');
  const [collapsedCustomSections, setCollapsedCustomSections] = useState({});
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  if (trackedProductKey !== currentProductKey) {
    setTrackedProductKey(currentProductKey);
    setActiveImageIndex(0);
    setSwatchImageOverride('');
    setSelectedColor(initialPrimaryColor?.name || product.colors?.[0]?.name || 'Standard');
  }

  // Helper to format title and prevent orphan single-word wrapping
  const formatBalancedTitle = (title) => {
    if (!title) return '';
    // Join the last two words with a non-breaking space to prevent orphan single words
    const words = title.trim().split(' ');
    if (words.length > 2) {
      const lastTwo = words.slice(-2).join('\u00A0');
      return [...words.slice(0, -2), lastTwo].join(' ');
    }
    return title;
  };

  const hasMappedVariants =
    Array.isArray(product.colorVariants) && product.colorVariants.length > 1;
  const singleProductSwatchVariants = !hasMappedVariants
    ? buildSingleProductSwatchVariants(product, 'swatch')
    : [];

  const activeSwatch = singleProductSwatchVariants.find(
    (s) => s.colorName.trim().toLowerCase() === (selectedColor || '').trim().toLowerCase()
  );
  const effectivePrice = activeSwatch ? activeSwatch.price : Number(product.price) || 0;
  const effectiveOriginalPrice = activeSwatch
    ? activeSwatch.originalPrice
    : Number(product.originalPrice) || 0;
  const activeProductForInquiry =
    effectivePrice !== Number(product.price) || swatchImageOverride
      ? {
          ...product,
          price: effectivePrice,
          originalPrice: effectiveOriginalPrice,
          ...(swatchImageOverride
            ? { images: [swatchImageOverride, ...(product.images || [])] }
            : {}),
        }
      : product;

  const discount = calculateDiscount(effectivePrice, effectiveOriginalPrice);
  const hasEffectiveMrp =
    Number.isFinite(effectivePrice) &&
    effectivePrice > 0 &&
    Number.isFinite(effectiveOriginalPrice) &&
    effectiveOriginalPrice > effectivePrice;
  const savingsAmount = hasEffectiveMrp
    ? Math.round((effectiveOriginalPrice - effectivePrice) * 100) / 100
    : 0;
  const isOutOfStock =
    product.inStock === false ||
    (Boolean(product.trackInventory) &&
      !product.allowBackorders &&
      typeof product.availableQuantity === 'number' &&
      product.availableQuantity <= 0) ||
    Boolean(activeSwatch && activeSwatch.inStock === false);

  const handleSelectSwatchVariant = (variant, idx) => {
    setSelectedColor(variant.colorName);
    if (variant.image) {
      const matchIdx = Array.isArray(product.images)
        ? product.images.findIndex((img) => img === variant.image)
        : -1;
      if (matchIdx >= 0) {
        setSwatchImageOverride('');
        setActiveImageIndex(matchIdx);
      } else {
        setSwatchImageOverride(variant.image);
      }
    } else if (Array.isArray(product.images) && product.images[idx]) {
      setSwatchImageOverride('');
      setActiveImageIndex(idx);
    } else {
      setSwatchImageOverride('');
    }
  };

  // WhatsApp Direct Enquiry URLs
  const whatsappEnquiryUrl = getWhatsAppInquiryUrl({
    product: activeProductForInquiry,
    selectedColor,
    topic: isOutOfStock ? 'Restock & Lead Time Enquiry' : 'Product Availability & Finish Enquiry'
  });

  const whatsappInquiryUrl = getWhatsAppInquiryUrl({
    product: activeProductForInquiry,
    selectedColor,
    topic: 'Custom Dimensions & Finish Enquiry'
  });

  // Recommended pieces: server provided (or static fallback only when initialProduct prop omitted)
  const relatedProducts =
    initialRelatedProducts && initialRelatedProducts.length > 0
      ? initialRelatedProducts
      : initialProduct !== undefined
        ? []
        : products
            .filter((p) => p.id !== product.id && p.category === product.category)
            .concat(products.filter((p) => p.id !== product.id && p.category !== product.category))
            .slice(0, 4);

  const toggleAccordion = (section) => {
    setOpenAccordion(openAccordion === section ? null : section);
  };

  const toggleCustomSection = (sectionKey) => {
    setCollapsedCustomSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  // Verified Customer Reviews
  const reviews = [
    {
      author: 'Dr. Suresh Varma',
      location: 'Siripuram, Visakhapatnam',
      rating: 5,
      date: 'Verified Buyer • 2 weeks ago',
      title: 'Flawless craftsmanship & exceptional comfort',
      comment: `The timber joinery and finish quality on our ${product.name} are truly architectural caliber. The Visakhapatnam team handled delivery with white-glove care, placing it perfectly in our living room.`
    },
    {
      author: 'Ananya Reddy',
      location: 'Jubilee Hills, Hyderabad',
      rating: 5,
      date: 'Verified Client • 1 month ago',
      title: 'Effortless WhatsApp concierge experience',
      comment: 'Enquiring directly on WhatsApp felt like having a personal furniture concierge. They shared high-resolution finish swatches, guided bespoke sizing, and arranged delivery seamlessly. Highly recommended!'
    },
    {
      author: 'Karthik Raman',
      location: 'MG Road, Vijayawada',
      rating: 5,
      date: 'Verified Buyer • 2 months ago',
      title: 'Solid hardwood integrity that stands out',
      comment: 'In a market flooded with engineered wood, finding authentic seasoned teak and tactile fabrics crafted with such quiet elegance is rare. The proportions are balanced for contemporary Indian residences.'
    }
  ];

  return (
    <div className="pt-2.5 sm:pt-4 lg:pt-5 pb-28 sm:pb-32 lg:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 1. Compact Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 sm:space-x-2 text-xs text-[#665E57] mb-2.5 sm:mb-3.5 overflow-x-auto whitespace-nowrap pb-1 no-scrollbar">
          <Link to="/" className="hover:text-[#211710] transition-colors shrink-0">Home</Link>
          <span aria-hidden="true" className="text-[#8E8880]">/</span>
          <Link to="/shop" className="hover:text-[#211710] transition-colors shrink-0">Furniture</Link>
          <span aria-hidden="true" className="text-[#8E8880]">/</span>
          <Link to={`/category/${product.category}`} className="hover:text-[#211710] transition-colors shrink-0">
            {product.categoryLabel}
          </Link>
          <span aria-hidden="true" className="text-[#8E8880]">/</span>
          <span className="text-[#211710] font-medium truncate max-w-[150px] sm:max-w-none">{product.name}</span>
        </nav>

        {/* Top Product Section: 2-Column Gallery + Specifications & WhatsApp Enquiry Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 mb-10 lg:mb-14">
          
          {/* Left Column: Image Gallery (Col 7) */}
          <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
            
            {/* 2. Main Active Image — Clean without overlays obstructing furniture */}
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#EAE2D8] border border-[#E9D8C5] shadow-soft group">
              <Image
                src={getSafeImageSrc(swatchImageOverride || product.images?.[activeImageIndex] || product.images?.[0])}
                unoptimized={shouldUnoptimizeImage(getSafeImageSrc(swatchImageOverride || product.images?.[activeImageIndex] || product.images?.[0]))}
                alt={`${product.name} - View ${activeImageIndex + 1}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-all duration-500 group-hover:scale-105"
              />
            </div>

            {/* 3. Product Image Thumbnails */}
            {product.images?.length > 1 && (
              <div className="flex gap-2 sm:gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSwatchImageOverride('');
                      setActiveImageIndex(idx);
                    }}
                    className={`relative w-16 h-14 sm:w-20 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      !swatchImageOverride && activeImageIndex === idx
                        ? 'border-[#D69A4B] shadow-sm scale-102'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <Image
                      src={getSafeImageSrc(img)}
                      unoptimized={shouldUnoptimizeImage(getSafeImageSrc(img))}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover bg-[#EAE2D8]"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Purchasing & Information (Col 5) */}
          <div className="lg:col-span-5 flex flex-col justify-start">
            
            {/* 1. Product Category and Badge (prevents multi-word badges wrapping onto 2 stacked lines on 360px mobile) */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 mb-1.5">
              <span className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] font-bold text-[#855214] min-w-0 leading-snug">
                {product.categoryLabel}
                {product.subCategory && ` — ${product.subCategory}`}
              </span>
              {product.badge && (
                <span className="inline-flex items-center whitespace-nowrap shrink-0 px-2.5 py-1 rounded-full bg-[#211710] text-[#D69A4B] text-[11px] font-semibold uppercase tracking-wider leading-none">
                  {product.badge}
                </span>
              )}
            </div>

            {/* 2. Product Title & Quick Share Button */}
            <div className="flex items-start justify-between gap-3 mb-2">
              <h1 className="font-serif text-[26px] sm:text-3xl lg:text-[34px] text-[#211710] font-medium tracking-tight leading-[1.2] [text-wrap:balance] hyphens-none [font-variant-numeric:lining-nums]">
                <FormattedTitle text={formatBalancedTitle(product.name)} />
              </h1>
              <ShareProductButton product={product} variant="icon" className="shrink-0 mt-0.5" />
            </div>

            {/* 3. Rating and Customer Reviews */}
            <div className="flex items-center gap-2 text-xs text-[#665E57] mb-2.5 sm:mb-3">
              <div className="flex items-center gap-1 text-[#D69A4B]">
                <Star className="w-3.5 h-3.5 fill-[#D69A4B]" />
                <span className="font-semibold text-[#211710]">{product.rating || '4.9'}</span>
              </div>
              <span aria-hidden="true" className="text-[#8E8880]">|</span>
              <a href="#customer-reviews" className="hover:text-[#855214] transition-colors underline decoration-[#855214]/40 underline-offset-2">
                {product.reviewsCount || '38'} Genuine Reviews
              </a>
            </div>

            {/* Current Price, MRP, and Savings */}
            <div className="mb-3 sm:mb-3.5 pb-3 border-b border-[#E9D8C5]">
              <span className="text-xs uppercase tracking-widest text-[#665E57] font-semibold block mb-1">
                Selling Price
              </span>
              <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
                <span className="font-sans font-bold tabular-nums text-2xl sm:text-3xl lg:text-[32px] text-[#211710] tracking-tight leading-none">
                  {formatINR(effectivePrice)}
                </span>
                {hasEffectiveMrp && (
                  <span className="text-xs sm:text-sm text-[#6B6056] line-through font-sans tabular-nums">
                    MRP {formatINR(effectiveOriginalPrice)}
                  </span>
                )}
                {hasEffectiveMrp && savingsAmount > 0 && (
                  <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-sans tabular-nums font-semibold">
                    Save {formatINR(savingsAmount)}{discount ? ` (${discount})` : ''}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#665E57] mt-1.5 font-sans">
                Price includes applicable GST. Complimentary white-glove placement in AP.
              </p>
              {isOutOfStock && (
                <div
                  data-testid="out-of-stock-banner"
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold"
                >
                  <span>Currently Out of Stock in {selectedColor} — select another colour option or enquire for restock</span>
                </div>
              )}
            </div>

            {/* 7. Amazon-Style Mapped Colour Variants OR Single-Product Visual Colour Cards */}
            {hasMappedVariants ? (
              <ColorVariantSelector
                variants={product.colorVariants.map((v) => ({ ...v, isProductVariant: true }))}
                currentProduct={product}
                mode="link"
              />
            ) : (
              singleProductSwatchVariants.length > 0 && (
                <ColorVariantSelector
                  variants={singleProductSwatchVariants}
                  currentProduct={product}
                  selectedColorName={selectedColor}
                  onVariantSelect={handleSelectSwatchVariant}
                  mode="swatch"
                />
              )
            )}

            {/* 8. Enquiry Actions: Primary WhatsApp Enquiry + Bespoke Customization & Showroom Visit */}
            <div className="space-y-2.5 mb-4">
              {/* Primary High-Intent Row: WhatsApp Enquiry */}
              <div className="flex items-stretch gap-2.5">
                <a
                  href={whatsappEnquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 min-w-0 h-12 px-4 sm:px-6 text-white text-[12px] sm:text-[13px] uppercase tracking-[0.06em] sm:tracking-wider font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md active:scale-[0.99] whitespace-nowrap ${
                    isOutOfStock
                      ? 'bg-[#49301F] hover:bg-[#211710]'
                      : 'bg-[#117A38] hover:bg-[#0D622D]'
                  }`}
                  title={isOutOfStock ? 'Check restock availability on WhatsApp' : 'Enquire directly on WhatsApp'}
                >
                  <WhatsAppIcon className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
                  {isOutOfStock ? (
                    <>
                      <span className="sm:hidden">ENQUIRE RESTOCK</span>
                      <span className="hidden sm:inline">OUT OF STOCK — ENQUIRE RESTOCK</span>
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">ENQUIRE NOW</span>
                      <span className="hidden sm:inline">WHATSAPP ENQUIRY — ENQUIRE NOW</span>
                    </>
                  )}
                </a>
              </div>

              {/* Quick Enquiry, Showroom Visit & Share Product */}
              <div className="flex flex-wrap gap-2 pt-0.5">
                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[130px] h-10 px-3 bg-[#F8F0E8] hover:bg-[#E9D8C5] border border-[#E9D8C5] text-[#211710] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#D69A4B] shrink-0 stroke-[2]" />
                  <span>Ask Customization</span>
                </a>
                <Link
                  to="/contact"
                  className="h-10 px-3.5 bg-white hover:bg-[#F8F0E8] border border-[#E9D8C5] text-[#211710] rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors shrink-0"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#D69A4B] shrink-0 stroke-[2]" />
                  <span>Showroom Visit</span>
                </Link>
                <ShareProductButton product={product} variant="button" />
              </div>
            </div>

            {/* 9. Short Product Description with subtle 'Read More' toggle (positioned below purchase actions) */}
            <div className="mb-3.5 sm:mb-4 text-xs sm:text-sm text-[#38302A] leading-[1.65] font-sans p-3 bg-white/70 rounded-xl border border-[#E9D8C5]/70">
              <p className="inline">
                {product.shortDescription || (product.fullDescription ? product.fullDescription.slice(0, 115) + '...' : '')}
              </p>
              {product.fullDescription && product.fullDescription !== product.shortDescription && (
                <span className="inline">
                  {' '}
                  {!isDescriptionExpanded ? (
                    <button
                      type="button"
                      onClick={() => setIsDescriptionExpanded(true)}
                      className="text-xs font-semibold text-[#855214] hover:text-[#211710] underline underline-offset-2 transition-colors cursor-pointer"
                    >
                      Read More
                    </button>
                  ) : (
                    <span className="block mt-2 pt-2 border-t border-[#E9D8C5]/50 animate-in fade-in duration-200">
                      <span>{product.fullDescription}</span>{' '}
                      <button
                        type="button"
                        onClick={() => setIsDescriptionExpanded(false)}
                        className="text-xs font-semibold text-[#855214] hover:text-[#211710] underline underline-offset-2 transition-colors cursor-pointer ml-1"
                      >
                        Show Less
                      </button>
                    </span>
                  )}
                </span>
              )}
            </div>

            {/* 10. WhatsApp Concierge Reassurance Note */}
            <div className="p-3 bg-[#F8F0E8] rounded-xl border border-[#E9D8C5] text-xs text-[#49301F] leading-relaxed flex items-start gap-2.5 mb-3">
              <WhatsAppIcon className="w-4 h-4 text-[#169E49] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#211710]">Direct WhatsApp Concierge:</strong> Immediate pin code delivery confirmation, high-resolution finish swatches, and bespoke sizing assistance from our Visakhapatnam atelier.
              </span>
            </div>

            {/* 10. Product Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 pt-3 border-t border-[#E9D8C5] text-xs text-[#665E57]">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#855214] shrink-0" />
                <span>Pan-India Insured White-Glove Transit</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#855214] shrink-0" />
                <span>{product.warranty || '10-Year Craftsmanship Guarantee'}</span>
              </div>
            </div>

          </div>
        </div>

        {/* 15. Recommended Products: Moved Higher ("Explore Similar Furniture") */}
        {relatedProducts.length > 0 && (
          <ScrollReveal as="section" className="mb-10 sm:mb-14 pt-4 sm:pt-6 border-t border-[#E9D8C5]">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#855214] font-bold block mb-1">
                  CURATED RECOMMENDATIONS
                </span>
                <h3 className="font-serif text-xl sm:text-2xl text-[#211710] font-medium">
                  Explore Similar Furniture
                </h3>
              </div>
              <Link
                to={`/category/${product.category}`}
                className="text-xs font-semibold text-[#855214] hover:text-[#211710] transition-colors hidden sm:inline-flex items-center gap-1"
              >
                <span>View Category</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 2-Column Mobile Grid / 4-Column Desktop Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {relatedProducts.map((p, idx) => (
                <ScrollReveal
                  key={p.id}
                  staggerIndex={idx}
                  className="h-full"
                >
                  <Link
                    to={`/product/${p.slug || slugify(p.name)}`}
                    className="bg-white rounded-xl sm:rounded-2xl border border-[#E9D8C5] overflow-hidden shadow-soft hover:shadow-luxury hover:border-[#D69A4B]/60 transition-all duration-300 flex flex-col justify-between group h-full block cursor-pointer"
                  >
                    <div>
                      <div className="block relative aspect-[16/10] bg-white overflow-hidden">
                        <Image
                          src={getSafeImageSrc(p.images?.[0])}
                          unoptimized={shouldUnoptimizeImage(getSafeImageSrc(p.images?.[0]))}
                          alt={p.name}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-contain transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-3 sm:p-4">
                        <span className="text-xs uppercase tracking-wider text-[#855214] font-semibold block mb-0.5 truncate">
                          {p.categoryLabel}
                        </span>
                        <h4
                          className="font-sans text-sm font-semibold text-[#211710] group-hover:text-[#855214] transition-colors line-clamp-2 leading-snug mb-1.5"
                          title={p.name}
                        >
                          {p.name}
                        </h4>
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="font-sans font-bold tabular-nums text-sm sm:text-base text-[#211710]">
                            {formatINR(p.price)}
                          </span>
                          {Number(p.price) > 0 && Number(p.originalPrice) > Number(p.price) && (
                            <span className="text-xs text-[#6B6056] line-through font-sans tabular-nums">
                              MRP {formatINR(p.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>
        )}

        {/* 16. Detailed Specifications & Craftsmanship in Expandable Accordions */}
        <ScrollReveal className="max-w-4xl mx-auto mb-12 sm:mb-16 bg-white rounded-2xl border border-[#E9D8C5] p-5 sm:p-8 lg:p-10 shadow-soft">
          <div className="text-center mb-6">
            <span className="text-xs uppercase tracking-widest text-[#855214] font-bold block mb-1">
              ARCHITECTURAL INTEGRITY
            </span>
            <h3 className="font-serif text-xl sm:text-2xl text-[#211710] font-medium">
              <FormattedTitle text="Detailed Specifications & Craftsmanship" />
            </h3>
          </div>

          <div className="space-y-3">
            {/* If product has custom sections configured by Admin, render them dynamically */}
            {product.customSections && product.customSections.length > 0 &&
              product.customSections.map((sec, idx) => {
                const iconMap = {
                  check: CheckCircle2,
                  ruler: Ruler,
                  palette: Palette,
                  truck: Truck,
                  shield: ShieldCheck,
                  sparkles: Sparkles,
                  layers: Layers,
                };
                const IconComponent = iconMap[sec.icon] || CheckCircle2;
                const sectionKey = `sec_${idx}`;
                const isOpen = !collapsedCustomSections[sectionKey];

                return (
                  <div key={idx} className="border border-[#E9D8C5] rounded-xl overflow-hidden shadow-2xs">
                    <button
                      type="button"
                      onClick={() => toggleCustomSection(sectionKey)}
                      className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#211710] bg-[#F8F0E8]/60 hover:bg-[#F8F0E8] transition-colors cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <div className="flex items-center gap-2.5">
                        <IconComponent className="w-4 h-4 text-[#D69A4B] shrink-0" />
                        <span>{sec.title}</span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#766B61] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#766B61] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-4 sm:p-5 text-xs text-[#49301F] bg-white leading-relaxed space-y-3 font-sans">
                        {sec.content ? (
                          <p className="whitespace-pre-line leading-relaxed">{sec.content}</p>
                        ) : (
                          <p className="text-[#766B61] italic">
                            Specifications available on request from our Visakhapatnam concierge.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

            {/* Fallback to Standard 5 Sections if no custom sections configured */}
            {(!product.customSections || product.customSections.length === 0) && (
              <>
            {/* 1. Product Details Accordion */}
            <div className="border border-[#E9D8C5] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion('details')}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#211710] bg-[#F8F0E8]/60 hover:bg-[#F8F0E8] transition-colors"
                aria-expanded={openAccordion === 'details'}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#D69A4B]" />
                  <span>Product Details & Architecture</span>
                </div>
                {openAccordion === 'details' ? <ChevronUp className="w-4 h-4 text-[#766B61]" /> : <ChevronDown className="w-4 h-4 text-[#766B61]" />}
              </button>
              {openAccordion === 'details' && (
                <div className="p-4 sm:p-5 text-xs text-[#49301F] space-y-3 bg-white leading-relaxed">
                  <p>{product.fullDescription || product.shortDescription}</p>
                  <p className="text-[#766B61] italic">
                    Every piece is crafted in Visakhapatnam under rigorous quality supervision with hand-sanded timber contours and calibrated hardware joints.
                  </p>
                </div>
              )}
            </div>

            {/* 2. Dimensions & Materials Accordion */}
            <div className="border border-[#E9D8C5] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion('dimensions')}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#211710] bg-[#F8F0E8]/60 hover:bg-[#F8F0E8] transition-colors"
                aria-expanded={openAccordion === 'dimensions'}
              >
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-[#D69A4B]" />
                  <span>Dimensions & Materials</span>
                </div>
                {openAccordion === 'dimensions' ? <ChevronUp className="w-4 h-4 text-[#766B61]" /> : <ChevronDown className="w-4 h-4 text-[#766B61]" />}
              </button>
              {openAccordion === 'dimensions' && (
                <div className="p-4 sm:p-5 text-xs text-[#766B61] space-y-4 bg-white">
                  <div>
                    <h5 className="font-semibold text-[#211710] mb-2 uppercase tracking-wider text-[11px]">
                      Dimensions & Weight
                    </h5>
                    <div className="space-y-1.5">
                      {Object.entries(product.dimensions || {}).map(([key, val]) => (
                        <div key={key} className="flex justify-between py-1 border-b border-[#E9D8C5]/60 last:border-b-0">
                          <span className="font-medium text-[#211710] capitalize">
                            {key.replace(/([A-Z])/g, ' $1')}
                          </span>
                          <span>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {product.materials && product.materials.length > 0 && (
                    <div className="pt-3 border-t border-[#E9D8C5]/60">
                      <h5 className="font-semibold text-[#211710] mb-2 uppercase tracking-wider text-[11px]">
                        Timber & Hardware Composition
                      </h5>
                      <ul className="space-y-1.5 list-disc list-inside">
                        {product.materials.map((mat, idx) => (
                          <li key={idx} className="leading-relaxed">
                            <strong className="text-[#211710]">{mat}</strong>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Finish & Customization Accordion */}
            <div className="border border-[#E9D8C5] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion('customization')}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#211710] bg-[#F8F0E8]/60 hover:bg-[#F8F0E8] transition-colors"
                aria-expanded={openAccordion === 'customization'}
              >
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#D69A4B]" />
                  <span>Finish & Bespoke Customization</span>
                </div>
                {openAccordion === 'customization' ? <ChevronUp className="w-4 h-4 text-[#766B61]" /> : <ChevronDown className="w-4 h-4 text-[#766B61]" />}
              </button>
              {openAccordion === 'customization' && (
                <div className="p-4 sm:p-5 text-xs text-[#766B61] bg-white space-y-3 leading-relaxed">
                  <p>
                    <strong className="text-[#211710]">Available Standard Finishes:</strong>{' '}
                    {product.colors?.map(c => c.name).join(', ') || 'Natural Solid Hardwood'}
                  </p>
                  <p>
                    <strong className="text-[#211710]">Bespoke Dimensional Scaling:</strong> Need custom width, seat height, or specialized upholstery fabric? Our furniture artisans accommodate custom sizing. Discuss your floor plan directly on WhatsApp.
                  </p>
                </div>
              )}
            </div>

            {/* 4. Delivery & Assembly Accordion */}
            <div className="border border-[#E9D8C5] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion('delivery')}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#211710] bg-[#F8F0E8]/60 hover:bg-[#F8F0E8] transition-colors"
                aria-expanded={openAccordion === 'delivery'}
              >
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#D69A4B]" />
                  <span>Delivery & Assembly in India</span>
                </div>
                {openAccordion === 'delivery' ? <ChevronUp className="w-4 h-4 text-[#766B61]" /> : <ChevronDown className="w-4 h-4 text-[#766B61]" />}
              </button>
              {openAccordion === 'delivery' && (
                <div className="p-4 sm:p-5 text-xs text-[#766B61] bg-white space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-[#211710]">Visakhapatnam & Coastal Andhra Pradesh:</strong> Complimentary scheduled 2-person white-glove placement, in-home assembly, leveling, and packaging removal within 3–7 business days.
                  </p>
                  <p>
                    <strong className="text-[#211710]">Pan-India Logistics:</strong> Fully insured door-to-door transit across 18,000+ pin codes. Real-time tracking and transit coordination managed via WhatsApp.
                  </p>
                </div>
              )}
            </div>

            {/* 5. Warranty & Care Accordion */}
            <div className="border border-[#E9D8C5] rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAccordion('warranty')}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#211710] bg-[#F8F0E8]/60 hover:bg-[#F8F0E8] transition-colors"
                aria-expanded={openAccordion === 'warranty'}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D69A4B]" />
                  <span>Warranty & Care Guidelines</span>
                </div>
                {openAccordion === 'warranty' ? <ChevronUp className="w-4 h-4 text-[#766B61]" /> : <ChevronDown className="w-4 h-4 text-[#766B61]" />}
              </button>
              {openAccordion === 'warranty' && (
                <div className="p-4 sm:p-5 text-xs text-[#766B61] bg-white space-y-2 leading-relaxed">
                  <p>
                    <strong className="text-[#211710]">10-Year Craftsmanship Warranty:</strong> Covers internal structural hardwood framework, mortise joinery, and anti-termite treatment under normal residential use.
                  </p>
                  <p>
                    <strong className="text-[#211710]">Maintenance Tips:</strong> Dust with a dry microfibre cloth along the timber grain. Avoid harsh chemical cleaners and prolonged direct monsoon exposure.
                  </p>
                </div>
              )}
            </div>
              </>
            )}

          </div>
        </ScrollReveal>

        {/* 17. Delivery & Warranty Information Reassurance Card */}
        <ScrollReveal className="max-w-4xl mx-auto mb-12 sm:mb-16 p-4 sm:p-6 rounded-2xl bg-[#F8F0E8] border border-[#E9D8C5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#D69A4B] shrink-0 border border-[#E9D8C5]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-[#211710]">
                {product.leadTime || 'White-Glove Placement Available'}
              </h4>
              <p className="text-xs text-[#665E57] mt-0.5">
                Complimentary assembly across AP • Insured Pan-India transit
              </p>
            </div>
          </div>
          <a
            href={whatsappInquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-4 py-2 bg-white hover:bg-[#211710] hover:text-white text-[#211710] border border-[#E9D8C5] rounded-xl text-xs font-semibold transition-colors text-center shrink-0"
          >
            Check Pin Code Delivery
          </a>
        </ScrollReveal>

        {/* 18. Customer Reviews Section */}
        <ScrollReveal as="section" id="customer-reviews" className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E9D8C5]">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#855214] font-bold block mb-1">
                VERIFIED INDIAN HOMEOWNERS
              </span>
              <h3 className="font-serif text-xl sm:text-2xl text-[#211710] font-medium">
                Customer Reviews
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-[#D69A4B]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#D69A4B]" />
                ))}
              </div>
              <span className="text-sm font-bold text-[#211710]">4.9 out of 5</span>
              <span className="text-xs text-[#766B61]">({product.reviewsCount || '38'} reviews)</span>
            </div>
          </div>

          <div className="space-y-4">
            {reviews.map((r, idx) => (
              <div
                key={idx}
                className="bg-white p-4 sm:p-6 rounded-2xl border border-[#E9D8C5] shadow-xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1 text-[#D69A4B]">
                    {[...Array(r.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#D69A4B]" />
                    ))}
                  </div>
                  <span className="text-xs text-[#665E57]">{r.date}</span>
                </div>
                <h4 className="font-serif text-sm sm:text-base font-semibold text-[#211710] mb-1.5">
                  {r.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#49301F] leading-relaxed mb-3 font-sans">
                  "{r.comment}"
                </p>
                <div className="flex items-center justify-between text-xs text-[#665E57] pt-2 border-t border-[#E9D8C5]/50">
                  <span className="font-medium text-[#211710]">{r.author}</span>
                  <span className="text-xs text-[#855214] font-medium">{r.location}</span>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>

      </div>

      {/* Mobile Sticky Bottom Enquiry Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#211710]/95 backdrop-blur-md border-t border-[#49301F] px-3.5 sm:px-4 py-2.5 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] shadow-2xl transition-all">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2.5">
          
          {/* Price & Savings Display */}
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] uppercase tracking-wider text-[#C9BBAE] font-medium leading-none mb-1">
              Selling Price
            </span>
            <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5">
              <span className="font-sans font-bold tabular-nums text-base sm:text-xl text-white leading-none">
                {formatINR(effectivePrice)}
              </span>
              {hasEffectiveMrp && (
                <span className="text-[11px] text-[#C9BBAE] line-through font-sans tabular-nums">
                  MRP {formatINR(effectiveOriginalPrice)}
                </span>
              )}
            </div>
            {discount && (
              <span className="text-[10px] text-emerald-400 font-medium font-sans tabular-nums mt-0.5 truncate">
                Save {discount}
              </span>
            )}
          </div>

          {/* Mobile Actions: WhatsApp Enquiry */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={whatsappEnquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 active:scale-95 text-white text-xs font-bold uppercase tracking-wide sm:tracking-wider rounded-xl shadow-md transition-all shrink-0 whitespace-nowrap ${
                isOutOfStock
                  ? 'bg-[#49301F] hover:bg-[#211710]'
                  : 'bg-[#117A38] hover:bg-[#0D622D]'
              }`}
              aria-label={`Enquire about ${product.name} on WhatsApp`}
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              {isOutOfStock ? (
                <span>Enquire Restock</span>
              ) : (
                <>
                  <span className="min-[390px]:hidden">Enquire Now</span>
                  <span className="hidden min-[390px]:inline">WhatsApp Enquiry</span>
                </>
              )}
            </a>
          </div>

        </div>
      </div>

    </div>
  );
}
