"use client";

import Link from "next/link";
import { Item } from "./NavBar";
import { forwardRef, useEffect, useRef, useState } from "react";
import { gsap, ScrollToPlugin, useGSAP } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { DUR, EASE } from "@/lib/motion/tokens";
import { usePageTransition } from "@/lib/motion/PageTransition";

interface SideBarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  items: Item[];
}

const categories = [
  { name: "clothes", href: "/all-products/clothes" },
  { name: "electronics", href: "/all-products/electronics" },
  { name: "furniture", href: "/all-products/furniture" },
  { name: "accessories", href: "/all-products/accessories" },
];

const SideBar = forwardRef<HTMLDivElement, SideBarProps>(
  ({ isOpen, setIsOpen, items }, ref) => {
    useEffect(() => {
      if (isOpen) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }

      return () => {
        document.body.style.overflow = "";
      };
    }, [isOpen]);

    const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
    const list = useRef<HTMLUListElement>(null);

    gsap.registerPlugin(ScrollToPlugin);
    const navigateTo = usePageTransition();
    const handleShopClick = (href: string) => {
      // On the home page "Shop" scrolls to the categories; anywhere else it opens the shop index.
      if (document.querySelector(href)) {
        gsap.to(window, { scrollTo: href, duration: 2, ease: "power1.out" });
      } else {
        navigateTo("/all-products", "Shop");
      }
    };

    // Masked line reveal of the menu entries each time the panel opens.
    useGSAP(
      () => {
        if (!isOpen || prefersReducedMotion()) return;
        gsap.from("[data-menu-line]", {
          yPercent: 110,
          duration: DUR.md,
          ease: EASE.enter,
          stagger: 0.06,
          delay: 0.15,
        });
      },
      { scope: list, dependencies: [isOpen], revertOnUpdate: true },
    );

    const lineClass = "block font-serif text-[44px] leading-[1.05] tracking-[-0.01em]";

    return (
      <div
        ref={ref}
        id="mobile-menu"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed left-0 top-0 z-50 flex h-[100dvh] w-[min(88vw,380px)] flex-col border-r border-ink bg-linen
            ${isOpen ? "translate-x-0" : "-translate-x-full"}
            transition-transform duration-500 ease-move`}
      >
        <div className="flex h-16 items-center justify-between border-b border-hairline px-5">
          <span className="font-mono text-[14px] font-medium tracking-[0.42em]">SHOP.CO</span>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="-mr-2 min-h-[44px] px-2 font-mono text-[11px] uppercase tracking-[0.14em]"
          >
            Close
          </button>
        </div>

        <ul ref={list} className="flex flex-1 flex-col gap-1 overflow-y-auto px-5 py-8">
          {items.map((item: Item) => (
            <li key={item.href} className="overflow-hidden" onClick={() => setIsOpen(false)}>
              {item.name === "Home" ? (
                <Link href={item.href} data-menu-line className={lineClass}>
                  {item.name}
                </Link>
              ) : (
                <button type="button" data-menu-line className={`${lineClass} text-left`} onClick={() => handleShopClick(item.href)}>
                  {item.name}
                </button>
              )}
            </li>
          ))}

          {/* Categories */}
          <li className="mt-6 border-t border-hairline pt-5">
            <button
              type="button"
              aria-expanded={isCategoriesOpen}
              aria-controls="mobile-menu-categories"
              className="flex min-h-[44px] w-full items-center justify-between"
              onClick={(e) => {
                e.stopPropagation();
                setIsCategoriesOpen(!isCategoriesOpen);
              }}
            >
              <span className="eyebrow text-ink">Categories</span>
              <span aria-hidden="true" className={`font-mono transition-transform duration-300 ${isCategoriesOpen ? "rotate-45" : ""}`}>
                +
              </span>
            </button>

            <ul
              id="mobile-menu-categories"
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-move ${
                isCategoriesOpen ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
              }`}
            >
              <li className="min-h-0 overflow-hidden">
                <ul className="flex flex-col pb-2 pt-1">
                  {categories.map((cat, index) => (
                    <li key={cat.href} className="border-b border-hairline last:border-b-0">
                      <Link
                        href={cat.href}
                        tabIndex={isCategoriesOpen ? undefined : -1}
                        onClick={() => setIsOpen(false)}
                        className="flex min-h-[52px] items-baseline justify-between text-[17px] capitalize"
                      >
                        {cat.name}
                        <span className="font-mono text-[11px] text-taupe">0{index + 1}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    );
  },
);
SideBar.displayName = "SideBar";
export default SideBar;
