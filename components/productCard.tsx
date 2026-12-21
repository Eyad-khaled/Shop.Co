"use client";
import { Product } from "@/app/interfaces/product";
import { TransitionLink } from "@/lib/motion/PageTransition";
import { brandOrCategory, discountBadge, formatPrice, plateNumber, salePrice } from "@/lib/presentation";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/motion/gsap";

interface ProductCardProps {
  product: Product;
  /** The large editorial plate that opens a listing page. */
  feature?: boolean;
  /** Above-the-fold cards load their image eagerly. */
  priority?: boolean;
}

const ProductCard = ({ product, feature = false, priority = false }: ProductCardProps) => {
  const altImage = product.images?.[1];
  const discount = discountBadge(product);
  const sizes = feature ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw";
  // The hover photo starts loading once the card is near the screen, and the hover wipe only
  // switches on after it has loaded and decoded, so the first hover never shows a blank frame.
  const card = useRef<HTMLElement>(null);
  const [nearView, setNearView] = useState(false);
  const [altReady, setAltReady] = useState(false);

  useEffect(() => {
    const el = card.current;
    if (!altImage || !el) return;
    // ScrollTrigger rather than IntersectionObserver: it measures through ScrollSmoother's
    // clipped wrapper, so the margin ahead of the viewport actually applies.
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top bottom+=400",
      once: true,
      onEnter: () => setNearView(true),
    });
    return () => trigger.kill();
  }, [altImage]);

  return (
    <article ref={card} data-plate className="group h-full">
      <TransitionLink
        data-testid="product-card"
        href={`/product/${product.id}`}
        label={product.title}
        className="flex h-full flex-col gap-3 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <div data-plate-frame className={`plate-frame ${feature ? "lg:aspect-auto lg:flex-1" : ""}`}>
          <Image
            src={product.images?.[0] ?? product.thumbnail}
            alt={product.title}
            fill
            sizes={sizes}
            priority={priority}
            className="object-contain p-[10%] transition-transform duration-[900ms] ease-enter group-hover:scale-[1.04]"
          />
          {altImage && nearView && (
            <div
              aria-hidden="true"
              data-alt-ready={altReady}
              className="absolute inset-0 bg-stone-deep transition-[clip-path] duration-700 ease-move [clip-path:inset(100%_0_0_0)] data-[alt-ready=true]:[@media(hover:hover)]:group-hover:[clip-path:inset(0_0_0_0)]"
            >
              <Image
                src={altImage}
                alt=""
                fill
                sizes={sizes}
                loading="eager"
                onLoad={(e) => {
                  e.currentTarget.decode().catch(() => undefined).finally(() => setAltReady(true));
                }}
                className="object-contain p-[10%]"
              />
            </div>
          )}
          <span className={`absolute left-3 top-3 font-mono tracking-[0.1em] ${feature ? "text-xs lg:left-5 lg:top-5" : "text-[11px]"}`}>
            No. {plateNumber(product.id)}
          </span>
          {discount > 0 && (
            <span className={`absolute right-3 top-3 font-mono text-oxblood ${feature ? "text-xs lg:right-5 lg:top-5" : "text-[11px]"}`}>
              −{discount}%
            </span>
          )}
          <span
            aria-hidden="true"
            className="absolute bottom-3 left-3 hidden translate-y-2 bg-ink px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-linen opacity-0 transition duration-500 ease-enter [@media(hover:hover)]:block group-hover:translate-y-0 group-hover:opacity-100"
          >
            VIEW →
          </span>
        </div>

        <div data-plate-text className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-taupe">
            <span className="truncate">{brandOrCategory(product)}</span>
            <span className="shrink-0 tabular-nums">★ {product.rating.toFixed(1)}</span>
          </div>
          <div className={`flex gap-x-4 gap-y-1.5 ${feature ? "flex-col lg:flex-row lg:items-baseline lg:justify-between" : "flex-col"}`}>
            <h3 className={`font-serif leading-[1.05] text-ink ${feature ? "text-[28px] lg:text-[40px]" : "text-[20px] lg:text-[24px]"}`}>
              {product.title}
            </h3>
            <p className="flex shrink-0 items-baseline gap-2 tabular-nums">
              <span className={`font-medium ${feature ? "text-[17px]" : "text-[15px]"}`}>{formatPrice(salePrice(product))}</span>
              {discount > 0 && <span className="text-[13px] text-taupe line-through">{formatPrice(product.price)}</span>}
            </p>
          </div>
        </div>
      </TransitionLink>
    </article>
  );
};

export default ProductCard;
