import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f9f4",
          100: "#e3f2e3",
          200: "#c4e3c5",
          300: "#97cb98",
          400: "#64ab66",
          500: "#478b49",
          600: "#376f39",
          700: "#2d5830",
          800: "#264729",
          900: "#203c24"
        }
      }
    }
  },
  plugins: []
};

export default config;