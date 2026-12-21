"use client"
import { useRouter, useSearchParams } from "next/navigation";

interface ResetFiltersProps {
    /** "solid" fills the width (filter rail, sheet); "inline" is a text button (empty state). */
    variant?: "solid" | "inline";
}
const ResetFilters = ({ variant = "solid" }: ResetFiltersProps) => {

    const router = useRouter();
    const searchParams = useSearchParams();
    const handleReset = () => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('sub');   // correct param name
        params.delete('price');


        router.push(`?${params.toString()}`);

    };
    const className =
        variant === "inline"
            ? "min-h-[44px] border border-ink px-6 text-[13px] font-medium transition-colors duration-500 ease-move hover:bg-ink hover:text-linen"
            : "min-h-[48px] w-full border border-ink text-[13px] font-medium transition-colors duration-500 ease-move hover:bg-ink hover:text-linen";
    return (
        <button type="button" data-testid="reset-filters" onClick={handleReset} className={className}>Clear filters</button>

    );
};

export default ResetFilters;
