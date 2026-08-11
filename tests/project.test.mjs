import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("mantém a aplicação em React, TypeScript e Vite", async () => {
  const [packageJson, viteConfig, indexHtml] = await Promise.all([
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../vite.config.ts", import.meta.url), "utf8"),
    readFile(new URL("../index.html", import.meta.url), "utf8"),
  ]);

  assert.match(packageJson, /"react"/);
  assert.match(packageJson, /"vite"/);
  assert.match(viteConfig, /@vitejs\/plugin-react/);
  assert.match(indexHtml, /Consulta de CEP \| CEP.CERTO/);
});

test("mantém a consulta separada em serviço e componente", async () => {
  const [component, service] = await Promise.all([
    readFile(new URL("../src/components/CepFinder.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/services/viacep.ts", import.meta.url), "utf8"),
  ]);

  assert.match(component, /useCepHistory/);
  assert.match(service, /viacep\.com\.br\/ws/);
});
