import type { SxProps, Theme } from "@mui/material/styles";

/** MUI range slider restyled for the storefront: hairline rail, ink track, small ink thumbs. */
export const priceSliderSx: SxProps<Theme> = {
  color: "#151413",
  height: "1px",
  padding: "16px 0",
  "& .MuiSlider-rail": { height: "1px", backgroundColor: "#D6CFC3", opacity: 1 },
  "& .MuiSlider-track": { height: "1px", border: "none" },
  "& .MuiSlider-thumb": {
    width: 14,
    height: 14,
    boxShadow: "none",
    "&:hover, &.Mui-focusVisible": { boxShadow: "0 0 0 6px rgba(21,20,19,0.12)" },
    "&.Mui-active": { boxShadow: "0 0 0 8px rgba(21,20,19,0.16)" },
  },
  "& .MuiSlider-valueLabel": {
    backgroundColor: "#151413",
    borderRadius: 0,
    fontFamily: "var(--font-geist-mono)",
    fontSize: 11,
  },
};

export const subButtonClass = (active: boolean) =>
  `flex min-h-[44px] w-full items-center justify-between gap-3 border-b border-hairline text-left text-[14px] transition-colors duration-300 ${
    active ? "text-ink" : "text-taupe hover:text-ink"
  }`;
