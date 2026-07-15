import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: {
        node: true,
      }
    },
    rules: {
      "no-console": "warn",
      "no-unused-vars": "off", // Handled by typescript-eslint
      "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }],
    },
  },
  {
    ignores: ["dist/**", "build/**", "node_modules/**", "jest.config.js", "jest.setup.js"]
  }
);
