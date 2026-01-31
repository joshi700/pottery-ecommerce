import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Earthy & Artisanal pottery theme
        clay: {
          50: "#fdf8f6",
          100: "#f9ebe5",
          200: "#f3d5c8",
          300: "#e9b8a3",
          400: "#dc9275",
          500: "#c97a5a",
          600: "#b8624a",
          700: "#99503e",
          800: "#7d4437",
          900: "#673b31",
          950: "#371c18",
        },
        terracotta: {
          50: "#fdf6f3",
          100: "#fceae4",
          200: "#fad8cc",
          300: "#f5bda8",
          400: "#ed9676",
          500: "#e2714d",
          600: "#cf5633",
          700: "#ad4528",
          800: "#8f3b25",
          900: "#773525",
          950: "#40180f",
        },
        earth: {
          50: "#f8f6f4",
          100: "#efebe5",
          200: "#ded5ca",
          300: "#c9b9a7",
          400: "#b29883",
          500: "#a3826b",
          600: "#96735f",
          700: "#7d5e50",
          800: "#674e45",
          900: "#55423a",
          950: "#2d221e",
        },
        sage: {
          50: "#f6f7f4",
          100: "#e9ece3",
          200: "#d3d9c9",
          300: "#b3bea3",
          400: "#929f7c",
          500: "#75835e",
          600: "#5b6849",
          700: "#48523b",
          800: "#3c4333",
          900: "#333a2d",
          950: "#1a1e16",
        },
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        display: ["Playfair Display", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
