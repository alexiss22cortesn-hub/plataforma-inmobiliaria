import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

// T-070 / plan §6: service_role solo en src/app/api/cron/ y en scripts de terminal (nunca por una petición del usuario).
const sinServiceRole = {
  files: ["src/**/*.{ts,tsx}"],
  ignores: ["src/app/api/cron/**", "src/lib/supabase/admin.ts"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "@/lib/supabase/admin",
            message: "service_role solo se usa en src/app/api/cron/ (constitución, plan §6).",
          },
        ],
      },
    ],
    "no-restricted-syntax": [
      "error",
      {
        selector: "MemberExpression[property.name='SUPABASE_SERVICE_ROLE_KEY']",
        message: "service_role solo se usa en src/app/api/cron/ (constitución, plan §6).",
      },
    ],
  },
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  sinServiceRole,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "src/lib/supabase/tipos.ts"]),
]);
