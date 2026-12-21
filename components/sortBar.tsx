"use client";

import { useRouter, useSearchParams } from "next/navigation";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";

const selectSx = {
    minHeight: 44,
    borderRadius: 0,
    fontFamily: "var(--font-geist-sans)",
    fontSize: 13,
    fontWeight: 500,
    color: "#151413",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: "#151413", borderWidth: "1px !important" },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#151413" },
    "& .MuiSelect-select": { paddingTop: "11px", paddingBottom: "11px", paddingLeft: "16px" },
    "& .MuiSvgIcon-root": { color: "#151413" },
};

const menuPaperSx = {
    borderRadius: 0,
    marginTop: "6px",
    backgroundColor: "#F3F0EA",
    border: "1px solid #151413",
    boxShadow: "none",
    "& .MuiMenuItem-root": {
        minHeight: 44,
        fontFamily: "var(--font-geist-sans)",
        fontSize: 13,
        borderBottom: "1px solid #D6CFC3",
        "&:last-of-type": { borderBottom: "none" },
        "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: "#E4DED4", fontWeight: 600 },
        "&:hover": { backgroundColor: "#EBE6DE" },
    },
};

const SortBar = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentSort = searchParams.get("sort") ?? "";

    const handleChange = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());

        if (value) {
            params.set("sort", value);
        } else {
            params.delete("sort");
        }

        params.set("page", "1"); // reset pagination
        router.push(`?${params.toString()}`, { scroll: false });
    };

    return (
        <div className="flex items-center gap-3">
            <span id="sort-label" className="eyebrow hidden sm:inline">Sort</span>
            <Select
                size="small"
                data-testid="sort"
                value={currentSort}
                displayEmpty
                inputProps={{ "aria-labelledby": "sort-label" }}
                onChange={(e) => handleChange(e.target.value)}
                sx={selectSx}
                MenuProps={{ slotProps: { paper: { sx: menuPaperSx } } }}
            >
                <MenuItem data-testid="sort-option-" value="">Most popular</MenuItem>
                <MenuItem data-testid="sort-option-price-asc" value="price-asc">Price, low to high</MenuItem>
                <MenuItem data-testid="sort-option-price-desc" value="price-desc">Price, high to low</MenuItem>
                <MenuItem data-testid="sort-option-rating-desc" value="rating-desc">Top rated</MenuItem>
                <MenuItem data-testid="sort-option-title-asc" value="title-asc">Name, A to Z</MenuItem>
            </Select>
        </div>
    );
};

export default SortBar;
