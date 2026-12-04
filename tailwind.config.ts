import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Superficies: carbón de la marca, ligeramente cálido
        ink: {
          950: "#141a1c",
          900: "#1a2124",
          800: "#222b2f",
          700: "#2c373c",
          600: "#3b474d",
        },
        // Texto: crema cálido en lugar de blanco puro
        cream: {
          DEFAULT: "#f6efe8",
          muted: "#b9b1aa",
          faint: "#8a8580",
        },
        // Único acento: coral de la marca
        coral: {
          DEFAULT: "#ff847c",
          soft: "#ffa49d",
          deep: "#e86a62",
        },
        peach: "#fecea8",
        sage: "#99b898",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        page: "76rem",
      },
      zIndex: {
        bg: "-1",
        header: "40",
        menu: "50",
        skip: "60",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(4%, -3%, 0) scale(1.06)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        drift: "drift 22s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
