import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Module boundaries (docs/architecture.md):
// - other code imports a module only through its index.ts
// - dependencies one way: exam -> catalog, scoring -> exam, analytics -> scoring
// - identity is usable by all and depends on no module
// - domain/ is pure: no framework or database code
const modules = ["identity", "catalog", "exam", "scoring", "analytics"];
const allowedDeps = {
  identity: [],
  catalog: ["identity"],
  exam: ["catalog", "identity"],
  scoring: ["exam", "identity"],
  analytics: ["scoring", "identity"],
};

const deepImport = {
  group: ["@/modules/*/*", "**/modules/*/*"],
  message: "Import a module only through its index.ts (e.g. '@/modules/exam').",
};

const frameworkInDomain = [
  { group: ["next", "next/*", "react", "react-dom", "server-only"], message: "domain/ must be pure: no framework code." },
  { group: ["@supabase/*", "@/shared/supabase", "@/shared/supabase/*"], message: "domain/ must be pure: no database code." },
];

const rule = (patterns) => ["error", { patterns }];

const moduleConfigs = modules.flatMap((name) => {
  const forbidden = modules.filter((m) => m !== name && !allowedDeps[name].includes(m));
  const depPatterns = forbidden.map((m) => ({
    group: [`@/modules/${m}`],
    message: `'${name}' must not depend on '${m}' (one-way: exam -> catalog, scoring -> exam, analytics -> scoring).`,
  }));
  const leaveModule = {
    group: ["../../*"],
    message: "Do not reach into another module with relative paths; use '@/modules/<name>'.",
  };
  const leaveFromIndex = { group: ["../*"], message: leaveModule.message };
  return [
    {
      files: [`modules/${name}/**/*.{ts,tsx}`],
      rules: { "no-restricted-imports": rule([deepImport, ...depPatterns, leaveModule]) },
    },
    {
      files: [`modules/${name}/index.ts`],
      rules: { "no-restricted-imports": rule([deepImport, ...depPatterns, leaveFromIndex]) },
    },
    {
      files: [`modules/${name}/domain/**/*.{ts,tsx}`],
      rules: {
        "no-restricted-imports": rule([deepImport, ...depPatterns, leaveModule, ...frameworkInDomain]),
      },
    },
  ];
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["app/**/*.{ts,tsx}", "shared/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": rule([deepImport]) },
  },
  {
    files: ["shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": rule([
        deepImport,
        { group: ["@/modules", "@/modules/*"], message: "shared/ must not depend on modules." },
      ]),
    },
  },
  ...moduleConfigs,
  globalIgnores([".next/**", ".next-e2e/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
