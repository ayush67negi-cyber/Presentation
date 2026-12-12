import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  {
    files: ["components/canvas/**/*.{ts,tsx}"],
    rules: {
      // R3F's render loop intentionally mutates Three.js's imperative scene graph.
      "react-hooks/immutability": "off",
    },
  },
  globalIgnores([".next/**", "node_modules/**", "design/captures/**", "next-env.d.ts"]),
]);
