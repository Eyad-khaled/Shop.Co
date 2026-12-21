"use client";

import Pagination from "@mui/material/Pagination";
import { useRouter, useSearchParams } from "next/navigation";

interface Props {
    totalPages: number;
}

const paginationSx = {
    "& .MuiPaginationItem-root": {
        minWidth: 44,
        height: 44,
        margin: 0,
        borderRadius: 0,
        fontFamily: "var(--font-geist-mono)",
        fontSize: 13,
        color: "#6B655C",
        "&:hover": { backgroundColor: "transparent", color: "#151413" },
    },
    "& .MuiPaginationItem-root.Mui-selected": {
        backgroundColor: "transparent",
        color: "#151413",
        textDecoration: "underline",
        textUnderlineOffset: "6px",
        "&:hover": { backgroundColor: "transparent" },
    },
};

const PaginationBar = ({ totalPages }: Props) => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentPage = Number(searchParams.get("page")) || 1;

    const handleChange = (_: React.ChangeEvent<unknown>, value: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", value.toString());
        router.push(`?${params.toString()}`, { scroll: false });
    };

    return (
        <nav aria-label="Pagination" className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4 lg:mt-24">
            <span className="eyebrow tabular-nums">
                Page {String(currentPage).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
            </span>
            <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handleChange}
                getItemAriaLabel={(type, page) =>
                    type === "page" ? `Go to page ${page}` : `Go to ${type} page`
                }
                sx={paginationSx}
            />
        </nav>
    );
};

export default PaginationBar;
