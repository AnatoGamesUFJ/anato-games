import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Testes da lógica pura (regras dos jogos, ranking, datas) e de alguns
// componentes (esses declaram `// @vitest-environment jsdom`). Rode com
// `npm test`. O alias espelha o "@/*" do tsconfig.json.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
