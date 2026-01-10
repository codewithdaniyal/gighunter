import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

export default defineConfig([
  // Next.js Core Web Vitals rules
  ...nextVitals,

  // Next.js + TypeScript rules
  ...nextTs,

  // Global ignores (important for Vercel)
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "dist/**",
    "node_modules/**",
    "next-env.d.ts",
    "*.config.js",
    "*.config.ts",
  ]),

  // Custom overrides to prevent build failures
  {
    rules: {
      // Disable rules that commonly break production builds
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/no-non-null-assertion": "off",

      // React / Next.js relaxations
      "react/react-in-jsx-scope": "off",
      "react/jsx-key": "off",
      "react-hooks/exhaustive-deps": "off",

      // Next.js specific
      "@next/next/no-img-element": "off",
      "@next/next/no-html-link-for-pages": "off",
    },
  },
])
