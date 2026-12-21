"use client";

import Slider from "@mui/material/Slider";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import ResetFilters from "./ResetFilters";
import { subLabel } from "@/lib/presentation";
import { priceSliderSx, subButtonClass } from "./filterStyles";
interface Props {
    subcategories: string[];
}

const FilterBar = ({ subcategories }: Props) => {
    const searchParams = useSearchParams()

    const [value, setValue] = useState<number[]>([])
    const DEFAULT_PRICE: [number, number] = [0, 4000]

    useEffect(() => {
        const priceParam = searchParams.get("price")

        if (!priceParam) {
            setValue(DEFAULT_PRICE)
            return
        }

        const [min, max] = priceParam.split("-").map(Number)

        if (isNaN(min) || isNaN(max)) {
            setValue(DEFAULT_PRICE)
            return
        }

        setValue([min, max])
    }, [searchParams])
    const handlePriceCommitted = (_: Event, newValue: number[]) => {
        const params = new URLSearchParams(searchParams.toString());

        params.set("price", `${newValue[0]}-${newValue[1]}`);
        params.set("page", "1");

        router.push(`?${params.toString()}`, { scroll: false });
    };

    const router = useRouter();


    const activeSubs =
        searchParams.get("sub")?.split(",") ?? [];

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

        params.set("page", "1"); // reset pagination on filter change

        router.push(`?${params.toString()}`, { scroll: false });
    };

    return (
        <div className="flex flex-col gap-10">
            <section aria-labelledby="filter-sub-heading" className="flex flex-col">
                <h2 id="filter-sub-heading" className="eyebrow pb-3">Category</h2>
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
                                    <span className="link-underline" data-active={active}>{subLabel(sub)}</span>
                                    <span
                                        aria-hidden="true"
                                        className={`h-2 w-2 rounded-full transition-colors duration-300 ${active ? "bg-oxblood" : "bg-transparent ring-1 ring-hairline"}`}
                                    />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section aria-labelledby="filter-price-heading" className="flex flex-col gap-2">
                <h2 id="filter-price-heading" className="eyebrow">Price</h2>
                <p className="font-mono text-[15px] tabular-nums text-ink">
                    ${value[0] ?? 0} — ${value[1] ?? 0}
                </p>
                <Slider
                    getAriaLabel={(i) => (i === 0 ? "Minimum price" : "Maximum price")}
                    min={0}
                    max={5000}
                    value={value}
                    onChange={(_, v) => setValue(v as number[])}
                    //@ts-ignore
                    onChangeCommitted={handlePriceCommitted}
                    valueLabelDisplay="off"
                    sx={priceSliderSx}
                />
            </section>

            <ResetFilters />
        </div>
    );
};

export default FilterBar;