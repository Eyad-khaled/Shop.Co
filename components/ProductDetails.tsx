"use client";
import { useDispatch } from "react-redux";
import { addToCart } from "@/app/features/cartSlice";
import { Product } from "@/app/interfaces/product";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollSmoother, useGSAP } from "@/lib/motion/gsap";
import { magnet } from "@/lib/motion/magnet";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { SplitReveal } from "@/lib/motion/SplitReveal";
import { DUR, EASE } from "@/lib/motion/tokens";
import { TransitionLink } from "@/lib/motion/PageTransition";
import {
  brandOrCategory,
  discountBadge,
  formatPrice,
  formatReviewDate,
  groupOf,
  plateNumber,
  salePrice,
  starString,
  subLabel,
} from "@/lib/presentation";

interface ProductDetailsProps {
  product: Product;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

const ProductDetails = ({ product }: ProductDetailsProps) => {
  const dispatch = useDispatch();
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setquantity] = useState(1);
  const [IsSuccesful, setIsSuccesful] = useState(false);
  // Presentation only: the image underneath while the new one wipes in, and the wipe direction.
  const [previousImage, setPreviousImage] = useState<number | null>(null);
  const direction = useRef<1 | -1>(1);
  const stage = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMounted(true);
  }, []);

  const showImage = (index: number, dir: 1 | -1) => {
    direction.current = dir;
    setPreviousImage(currentImage);
    setCurrentImage(index);
  };

  const handleLeftArrowClick = () => {
    if (currentImage > 0) {
      showImage(currentImage - 1, -1);
    } else {
      showImage(product.images.length - 1, -1);
    }
  };
  const handleRightArrowClick = () => {
    if (currentImage === product.images.length - 1) {
      showImage(0, 1);
    } else {
      showImage(currentImage + 1, 1);
    }
  };

  const handleImageChange = (index: number) => {
    if (currentImage !== index) {
      showImage(index, index > currentImage ? 1 : -1);
    }
  };

  const handleAddToCart = () => {
    try {
      setIsSuccesful(true);
      dispatch(addToCart({ product, quantity }));
    } catch (err) {
      console.log(err);
    } finally {
      setquantity(1);
      setTimeout(() => {
        setIsSuccesful(false);
      }, 3000);
    }
  };

  // Image swap: the new image wipes across in the direction of travel, settling from a slight zoom.
  useGSAP(
    () => {
      if (previousImage === null) return;
      const top = stage.current?.querySelector<HTMLElement>("[data-stage-current]");
      if (!top || prefersReducedMotion()) {
        setPreviousImage(null);
        return;
      }
      const from = direction.current === 1 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
      gsap
        .timeline({ onComplete: () => setPreviousImage(null) })
        .fromTo(top, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.md, ease: EASE.move })
        .fromTo(top.querySelector("img"), { scale: 1.08 }, { scale: 1, duration: DUR.lg, ease: EASE.enter }, 0);
    },
    { scope: stage, dependencies: [currentImage] },
  );

  // Magnetic add-to-cart on fine pointers.
  useEffect(() => (cta.current ? magnet(cta.current, { strength: 0.12, radius: 1.1 }) : undefined), []);

  // Swipe between images on touch screens.
  const swipeStart = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") swipeStart.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) < 40 || product.images.length < 2) return;
    if (dx < 0) handleRightArrowClick();
    else handleLeftArrowClick();
  };

  const scrollToReviews = () => {
    const smoother = ScrollSmoother.get();
    if (smoother) smoother.scrollTo("#reviews", true, "top 96px");
    else document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" });
  };

  const discount = discountBadge(product);
  const finalPrice = salePrice(product);
  const group = groupOf(product.category);
  const hasGallery = product.images.length > 1;
  const details = [
    product.dimensions && {
      label: "Dimensions",
      value: `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm`,
    },
    product.sku && { label: "SKU", value: product.sku },
    { label: "Category", value: subLabel(product.category) },
    product.tags?.length ? { label: "Tags", value: product.tags.join(", ") } : null,
  ].filter(Boolean) as { label: string; value: string }[];
  const care = [
    { title: "Shipping & returns", lines: [product.shippingInformation, product.returnPolicy].filter(Boolean) as string[] },
    { title: "Warranty", lines: [product.warrantyInformation].filter(Boolean) as string[] },
  ].filter((c) => c.lines.length > 0);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:px-10">
      {/* Add-to-cart confirmation: portalled so it stays fixed on screen above the smooth-scroll content. */}
      {mounted &&
        createPortal(
          <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-5 right-5 z-[150] flex justify-center sm:left-auto sm:right-8 sm:justify-end">
            <div
              className={`flex items-center gap-4 bg-ink px-5 py-4 text-[13px] text-linen transition duration-500 ease-enter ${
                IsSuccesful ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              }`}
            >
              {IsSuccesful && (
                <>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-linen/70">Bag</span>
                  <span>Added to your bag.</span>
                </>
              )}
            </div>
          </div>,
          document.body,
        )}

      <nav aria-label="Breadcrumb" className="eyebrow flex flex-wrap gap-x-2 py-6 lg:py-8">
        {group ? (
          <TransitionLink href={`/all-products/${group}`} label={group} className="link-underline hover:text-ink">
            {group}
          </TransitionLink>
        ) : (
          <span>Shop</span>
        )}
        <span aria-hidden="true">/</span>
        <span>{subLabel(product.category)}</span>
        <span aria-hidden="true">/</span>
        <span>No. {plateNumber(product.id)}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Gallery */}
        <section className="flex flex-col-reverse gap-3 lg:col-span-7 lg:flex-row lg:gap-4" aria-label="Product images">
          {hasGallery && (
            <div className="flex gap-2 lg:flex-col" role="group" aria-label="Choose image">
              {product.images.map((image: string, index: number) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => handleImageChange(index)}
                  aria-label={`Show image ${index + 1} of ${product.images.length}`}
                  aria-pressed={currentImage === index}
                  className={`relative h-[80px] w-[64px] shrink-0 bg-stone transition-[outline-color] duration-300 lg:h-[100px] lg:w-[80px] ${
                    currentImage === index ? "outline outline-1 outline-ink" : "outline outline-1 outline-transparent hover:outline-hairline"
                  }`}
                >
                  <Image src={image} fill sizes="80px" alt="" className="object-contain p-2" />
                </button>
              ))}
            </div>
          )}

          <div
            ref={stage}
            className="relative aspect-[4/5] flex-1 touch-pan-y select-none overflow-hidden bg-stone"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
          >
            {previousImage !== null && (
              <div className="absolute inset-0">
                <Image src={product.images[previousImage]} fill sizes="(min-width: 1024px) 55vw, 100vw" alt="" className="object-contain p-[9%]" />
              </div>
            )}
            <div data-stage-current key={currentImage} className="absolute inset-0 bg-stone">
              <Image
                src={product.images[currentImage]}
                fill
                priority={currentImage === 0}
                sizes="(min-width: 1024px) 55vw, 100vw"
                alt={`${product.title}, image ${currentImage + 1} of ${product.images.length}`}
                className="object-contain p-[9%]"
              />
            </div>

            <span className="absolute left-4 top-4 font-mono text-[11px] tracking-[0.1em]">No. {plateNumber(product.id)}</span>
            {hasGallery && (
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-[0.1em] tabular-nums">
                  {pad2(currentImage + 1)} / {pad2(product.images.length)}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleLeftArrowClick}
                    aria-label="Previous image"
                    className="grid h-11 w-11 place-items-center border border-ink/80 bg-linen/60 transition-colors duration-300 hover:bg-ink hover:text-linen"
                  >
                    <svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                      <path d="M15 5H1M5 1L1 5l4 4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={handleRightArrowClick}
                    aria-label="Next image"
                    className="grid h-11 w-11 place-items-center border border-ink/80 bg-linen/60 transition-colors duration-300 hover:bg-ink hover:text-linen"
                  >
                    <svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                      <path d="M1 5h14M11 1l4 4-4 4" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Details */}
        <section className="flex flex-col gap-6 lg:col-span-5 lg:pt-2" aria-label="Product details">
          <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-taupe">
            <span>{brandOrCategory(product)}</span>
            {product.sku && <span>SKU {product.sku}</span>}
          </div>

          <h1 data-testid="product-title" className="font-serif text-[44px] leading-[0.95] tracking-[-0.02em] sm:text-[56px] lg:text-[64px]">
            <SplitReveal as="span" trigger="mount" className="block">
              {product.title}
            </SplitReveal>
          </h1>

          <button
            type="button"
            onClick={scrollToReviews}
            className="flex w-fit items-center gap-2 text-[13px] text-ink/80 hover:text-ink"
          >
            <span aria-hidden="true" className="tracking-[0.1em]">{starString(product.rating)}</span>
            <span className="tabular-nums">{product.rating.toFixed(2)}</span>
            <span aria-hidden="true">·</span>
            <span className="underline underline-offset-4">
              {product.reviews.length} {product.reviews.length === 1 ? "review" : "reviews"}
            </span>
          </button>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-y border-hairline py-5 tabular-nums">
            <span className="text-[32px] font-medium tracking-[-0.01em]">{formatPrice(finalPrice)}</span>
            {discount > 0 && (
              <>
                <span className="text-[16px] text-taupe line-through">{formatPrice(product.price)}</span>
                <span className="border border-oxblood px-2 py-0.5 font-mono text-[12px] text-oxblood">−{discount}%</span>
                <span className="ml-auto text-[13px] text-oxblood">You save {formatPrice(product.price - finalPrice)}</span>
              </>
            )}
          </div>

          <p className="text-[15px] leading-[1.7] text-ink/80">{product.description}</p>

          {product.availabilityStatus && (
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink/80">
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${product.stock && product.stock > 0 ? "bg-ink" : "bg-oxblood"}`} />
              {product.availabilityStatus}
              {typeof product.stock === "number" && product.stock > 0 && product.stock < 10 && ` — only ${product.stock} left`}
            </p>
          )}

          <div className="flex items-stretch gap-3">
            <div className="flex items-center border border-ink" role="group" aria-label="Quantity">
              <button
                type="button"
                data-testid="qty-dec"
                aria-label="Decrease quantity"
                data-at-min={quantity <= 1}
                onClick={() => (quantity > 1 ? setquantity(quantity - 1) : null)}
                className="grid h-14 w-12 place-items-center text-[20px] transition-opacity data-[at-min=true]:opacity-30"
              >
                −
              </button>
              <span data-testid="qty-value" aria-live="polite" className="w-8 text-center font-mono text-[15px] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                data-testid="qty-inc"
                aria-label="Increase quantity"
                onClick={() => setquantity(quantity + 1)}
                className="grid h-14 w-12 place-items-center text-[20px]"
              >
                +
              </button>
            </div>

            <button
              ref={cta}
              type="button"
              data-testid="add-to-cart"
              onClick={handleAddToCart}
              className={`group relative min-h-[58px] flex-1 overflow-hidden text-[14px] font-medium tracking-[0.02em] text-linen transition-colors duration-500 ease-move ${
                IsSuccesful ? "bg-oxblood" : "bg-ink hover:bg-ink-soft"
              }`}
            >
              <span className="relative block h-[20px] overflow-hidden">
                <span
                  className={`flex flex-col transition-transform duration-500 ease-enter ${IsSuccesful ? "-translate-y-1/2" : "translate-y-0"}`}
                >
                  <span className="h-[20px] leading-[20px]">
                    Add to bag — <span className="tabular-nums">{formatPrice(finalPrice * quantity)}</span>
                  </span>
                  <span className="h-[20px] leading-[20px]" aria-hidden={!IsSuccesful}>
                    Added ✓
                  </span>
                </span>
              </span>
            </button>
          </div>

          {(details.length > 0 || care.length > 0) && (
            <div className="border-b border-hairline">
              <details className="group border-t border-hairline" open>
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between text-[14px] font-medium [&::-webkit-details-marker]:hidden">
                  Details
                  <span aria-hidden="true" className="font-mono transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <dl className="grid grid-cols-[110px_1fr] gap-x-4 gap-y-2 pb-5 text-[14px]">
                  {details.map((d) => (
                    <div key={d.label} className="contents">
                      <dt className="text-taupe">{d.label}</dt>
                      <dd className="text-ink/90">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              </details>
              {care.map((c) => (
                <details key={c.title} className="group border-t border-hairline">
                  <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between text-[14px] font-medium [&::-webkit-details-marker]:hidden">
                    {c.title}
                    <span aria-hidden="true" className="font-mono transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <ul className="flex flex-col gap-1 pb-5 text-[14px] text-ink/90">
                    {c.lines.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          )}
        </section>
      </div>

      <section id="reviews" className="reviews mt-24 border-t border-ink pt-6 lg:mt-32" aria-labelledby="reviews-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <SplitReveal as="h2" className="font-serif text-[40px] leading-none lg:text-[56px]">
            What they said
          </SplitReveal>
          <p className="eyebrow tabular-nums" id="reviews-heading">
            {product.reviews.length} {product.reviews.length === 1 ? "review" : "reviews"} · avg ★ {product.rating.toFixed(2)}
          </p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {product.reviews.map((review, index) => (
            <figure key={index} className="flex flex-col gap-4 border-t border-hairline pt-5">
              <blockquote className="font-serif text-[28px] leading-[1.08] lg:text-[34px]">“{review.comment}”</blockquote>
              <figcaption className="font-mono text-[11px] uppercase tracking-[0.1em] text-taupe">
                <span aria-label={`${review.rating} out of 5 stars`}>{starString(review.rating)}</span> · {review.reviewerName} · Verified ·{" "}
                {formatReviewDate(review.date)}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;
