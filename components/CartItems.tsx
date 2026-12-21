"use client"
import { useSelector, useDispatch } from "react-redux"
import { RootState } from "@/app/store/store"
import { removeFromCart, addToCart, decreaseOne } from "@/app/features/cartSlice";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { DUR, EASE, STAGGER } from "@/lib/motion/tokens";
import { TransitionLink } from "@/lib/motion/PageTransition";
import { brandOrCategory, plateNumber, subLabel } from "@/lib/presentation";

const CartItems = () => {
    const cart = useSelector((state: RootState) => state.CartReducer.items)
    const dispatch = useDispatch()
    const [isMounted, setIsMounted] = useState(false)
    const root = useRef<HTMLDivElement>(null)
    const subtotal = cart.reduce((acc, item) => {
        return acc + item.product.price * item.quantity
    }, 0)
    const discountTotal = cart.reduce((acc, item) => {
        const itemDiscount =
            item.product.price *
            (item.product.discountPercentage / 100)

        return acc + itemDiscount * item.quantity
    }, 0)
    const shipping = subtotal > 100 ? 10 : 0
    const total = subtotal + shipping - discountTotal
    useEffect(() => {
        setIsMounted(true)
    }, [])

    // Rows rise in once when the bag first renders.
    useGSAP(
        () => {
            if (!isMounted || prefersReducedMotion()) return
            gsap.fromTo("[data-cart-row]", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: DUR.md, ease: EASE.enter, stagger: STAGGER.items })
        },
        { scope: root, dependencies: [isMounted] },
    )

    if (!isMounted) return null // prevents server/client mismatch

    const pieces = cart.reduce((sum, item) => sum + item.quantity, 0)

    return (
        <div ref={root} className="mx-auto w-full max-w-[1440px] px-5 pb-24 pt-10 sm:px-8 lg:px-10 lg:pt-14">
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
                <div>
                    <p className="eyebrow">Your bag — {String(pieces).padStart(2, "0")} {pieces === 1 ? "piece" : "pieces"}</p>
                    <h1 className="mt-3 font-serif text-[56px] leading-[0.9] tracking-[-0.02em] sm:text-[80px] lg:text-[104px]">The Bag</h1>
                </div>
                <TransitionLink href="/all-products/clothes" label="Shop" className="eyebrow link-underline text-ink">
                    ← Continue shopping
                </TransitionLink>
            </header>

            {cart.length === 0 ? (
                <div className="flex flex-col items-start gap-6 py-20">
                    <p className="font-serif text-[36px] leading-tight sm:text-[48px]">
                        Nothing here <em>yet.</em>
                    </p>
                    <p className="max-w-md text-[15px] text-ink/70">Pieces you add will wait for you here, saved on this device.</p>
                    <TransitionLink
                        href="/all-products/clothes"
                        label="Clothes"
                        className="grid min-h-[52px] place-items-center bg-ink px-8 text-[14px] font-medium text-linen transition-colors duration-500 ease-move hover:bg-ink-soft"
                    >
                        Start with clothes
                    </TransitionLink>
                </div>
            ) : (
                <div className="mt-2 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
                    <ul className="lg:col-span-8">
                        {cart.map((e) => {
                            const lineSale = (e.product.price * ((100 - e.product.discountPercentage) / 100)) * e.quantity
                            return (
                                <li
                                    key={e.product.id}
                                    data-cart-row
                                    data-testid="cart-item"
                                    data-product-id={e.product.id}
                                    className="grid grid-cols-[96px_1fr] gap-4 border-b border-hairline py-6 sm:grid-cols-[132px_1fr] sm:gap-6"
                                >
                                    <Link href={`/product/${e.product.id}`} className="relative aspect-[4/5] bg-stone" aria-label={e.product.title}>
                                        <Image src={e.product.images[0]} fill sizes="132px" alt="" className="object-contain p-[10%]" />
                                    </Link>

                                    <div className="flex min-w-0 flex-col justify-between gap-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="min-w-0">
                                                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-taupe">
                                                    No. {plateNumber(e.product.id)} · {brandOrCategory(e.product)}
                                                </p>
                                                <Link href={`/product/${e.product.id}`} className="mt-1 block font-serif text-[24px] leading-[1.05] sm:text-[28px]">
                                                    {e.product.title}
                                                </Link>
                                                <p className="mt-1 text-[13px] text-taupe">{subLabel(e.product.category)}</p>
                                            </div>
                                            <button
                                                type="button"
                                                data-testid="cart-remove"
                                                aria-label={`Remove ${e.product.title} from bag`}
                                                className="-mr-2 -mt-2 min-h-[44px] shrink-0 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-taupe transition-colors hover:text-oxblood"
                                                onClick={() => dispatch(removeFromCart(e.product.id))}
                                            >
                                                Remove
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap items-end justify-between gap-3">
                                            <div className="flex items-center border border-ink" role="group" aria-label={`Quantity of ${e.product.title}`}>
                                                <button
                                                    type="button"
                                                    data-testid="cart-dec"
                                                    aria-label="Decrease quantity"
                                                    data-at-min={e.quantity <= 1}
                                                    className="grid h-11 w-11 place-items-center text-[18px] data-[at-min=true]:opacity-30"
                                                    onClick={() => e.quantity > 1 ? dispatch(decreaseOne({ product: e.product, quantity: 1 })) : console.log('cant reduce again')}
                                                >
                                                    −
                                                </button>
                                                <span data-testid="cart-qty" aria-live="polite" className="w-7 text-center font-mono text-[14px] tabular-nums">{e.quantity}</span>
                                                <button
                                                    type="button"
                                                    data-testid="cart-inc"
                                                    aria-label="Increase quantity"
                                                    className="grid h-11 w-11 place-items-center text-[18px]"
                                                    onClick={() => dispatch(addToCart({ product: e.product, quantity: 1 }))}
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <div className="flex items-baseline gap-3 tabular-nums">
                                                <span className="text-[13px] text-taupe line-through">${(e.product.price * e.quantity).toFixed(2)}</span>
                                                <span className="text-[18px] font-medium">${lineSale.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>

                    <aside className="lg:col-span-4" aria-labelledby="summary-heading">
                        <div className="bg-stone p-6 sm:p-8">
                            <h2 id="summary-heading" className="font-serif text-[32px] leading-none">Summary</h2>
                            <dl className="mt-8 flex flex-col gap-3 text-[14px] tabular-nums">
                                <div className="flex justify-between">
                                    <dt className="text-ink/70">Subtotal</dt>
                                    <dd>${subtotal.toFixed(2)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-ink/70">Discount</dt>
                                    <dd className="text-oxblood">−${discountTotal.toFixed(2)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-ink/70">Shipping</dt>
                                    <dd>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</dd>
                                </div>
                                <div className="mt-3 flex items-baseline justify-between border-t border-ink pt-4">
                                    <dt className="font-medium">Total</dt>
                                    <dd data-testid="cart-total" className="text-[24px] font-medium">${total.toFixed(2)}</dd>
                                </div>
                            </dl>
                            <Link
                                href="/checkout"
                                className="mt-8 flex min-h-[58px] items-center justify-center gap-3 bg-ink text-[14px] font-medium text-linen transition-colors duration-500 ease-move hover:bg-ink-soft"
                            >
                                Go to checkout
                                <svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                                    <path d="M1 5h14M11 1l4 4-4 4" />
                                </svg>
                            </Link>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
};

export default CartItems
