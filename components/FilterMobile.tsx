"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import Slider from "@mui/material/Slider";
import ResetFilters from "./ResetFilters";
import { subLabel } from "@/lib/presentation";
import { priceSliderSx, subButtonClass } from "./filterStyles";

interface Props {
  subcategories: string[];
}

const FilterMobile = ({ subcategories }: Props) => {
  const [isVisible, setIsVisible] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const FilterRef = useRef<HTMLDivElement | null>(null);

  const [value, setValue] = useState<number[]>([]);
  const DEFAULT_PRICE: [number, number] = [0, 4000];

  useEffect(() => {
    const priceParam = searchParams.get("price");

    if (!priceParam) {
      setValue(DEFAULT_PRICE);
      return;
    }

    const [min, max] = priceParam.split("-").map(Number);

    if (isNaN(min) || isNaN(max)) {
      setValue(DEFAULT_PRICE);
      return;
    }

    setValue([min, max]);
  }, [searchParams]);

  useEffect(() => {
    if (isVisible) {
      const scrollY = window.scrollY;
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.overflow = "hidden";
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.overflow = "";
      window.scrollTo(0, parseInt(scrollY || "0") * -1);
    }

    return () => {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.overflow = "";
    };
  }, [isVisible]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        FilterRef.current &&
        !FilterRef.current.contains(event.target as Node)
      ) {
        setIsVisible(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handlePriceCommitted = (_: Event, newValue: number[]) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("price", `${newValue[0]}-${newValue[1]}`);
    params.set("page", "1");
    setIsVisible(false);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const activeSubs = searchParams.get("sub")?.split(",") ?? [];

  const handleChange = (sub: string) => {
    let newSubs = [...activeSubs];

    if (newSubs.includes(sub)) {
      newSubs = newSubs.filter((s) => s !== sub);
    } else {
      newSubs.push(sub);
    }

    const params = new URLSearchParams(searchParams.toString());

    if (newSubs.length === 0) {
      params.delete("sub");
    } else {
      params.set("sub", newSubs.join(","));
    }

    params.set("page", "1");
    setIsVisible(false);
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div>
      {/* Trigger */}
      <button
        type="button"
        data-testid="filter-open"
        aria-expanded={isVisible}
        aria-controls="mobile-filter-sheet"
        onClick={() => setIsVisible(!isVisible)}
        className="flex min-h-[44px] items-center gap-2 border border-ink px-4 text-[13px] font-medium"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M1 3.5h12M1 10.5h12" />
          <circle cx="4.5" cy="3.5" r="1.6" fill="#F3F0EA" />
          <circle cx="9.5" cy="10.5" r="1.6" fill="#F3F0EA" />
        </svg>
        Filter
        {activeSubs.length > 0 && (
          <span className="font-mono text-[11px] tabular-nums text-oxblood">({activeSubs.length})</span>
        )}
      </button>

      {/* Only mount the panel when visible — prevents click interception */}
      {/* Portalled to <body>: inside ScrollSmoother's transformed content, "fixed" would be relative to the page, not the screen. */}
      {isVisible && createPortal(
        <div id="mobile-filter-sheet" className="fixed inset-0 z-[9999]" role="dialog" aria-modal="true" aria-label="Filter products">
          {/* Backdrop */}
          <div className="absolute inset-0 animate-[opacity_0.3s_ease] bg-ink/40" onClick={() => setIsVisible(false)} />

          {/* Filter panel — single ref, conditionally rendered */}
          <div
            ref={FilterRef}
            className="absolute bottom-0 left-0 flex max-h-[88dvh] w-full animate-[slide-in-bottom_0.45s_cubic-bezier(0.16,1,0.3,1)] flex-col gap-8 overflow-y-auto bg-linen px-5 pb-8 pt-5"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <h2 className="font-serif text-[32px] leading-none">Filter</h2>
              <button
                type="button"
                onClick={() => setIsVisible(false)}
                className="min-h-[44px] font-mono text-[12px] uppercase tracking-[0.12em] underline underline-offset-4"
              >
                Close
              </button>
            </div>

            <section aria-labelledby="m-filter-sub" className="flex flex-col">
              <h3 id="m-filter-sub" className="eyebrow pb-3">Category</h3>
              <ul className="border-t border-hairline">
                {subcategories.map((sub) => {
                  const active = activeSubs.includes(sub);
                  return (
                    <li key={sub}>
                      <button
                        type="button"
                        data-testid={`sub-${sub}`}
                        aria-pressed={active}
                        onClick={() => handleChange(sub)}
                        className={subButtonClass(active)}
                      >
                        <span>{subLabel(sub)}</span>
                        <span aria-hidden="true" className={`h-2 w-2 rounded-full ${active ? "bg-oxblood" : "ring-1 ring-hairline"}`} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="m-filter-price" className="flex flex-col gap-2">
              <h3 id="m-filter-price" className="eyebrow">Price</h3>
              <p className="font-mono text-[15px] tabular-nums">
                ${value[0] ?? 0} — ${value[1] ?? 0}
              </p>
              <Slider
                getAriaLabel={(i) => (i === 0 ? "Minimum price" : "Maximum price")}
                min={0}
                max={5000}
                value={value}
                onChange={(_, v) => setValue(v as number[])}
                onChangeCommitted={handlePriceCommitted as any}
                valueLabelFormat={(val) => `$${val}`}
                valueLabelDisplay="auto"
                sx={priceSliderSx}
              />
            </section>

            <ResetFilters />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default FilterMobile;
