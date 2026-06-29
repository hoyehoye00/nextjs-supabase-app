import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  // 검사 제외 대상
  {
    ignores: [".next/", "node_modules/"],
  },

  ...compat.extends("next/core-web-vitals", "next/typescript"),

  {
    rules: {
      // any 사용 경고 (Supabase 생성 타입/shadcn 컴포넌트 충돌 방지)
      "@typescript-eslint/no-explicit-any": "warn",
      // import type 분리 강제
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      // 미사용 변수 (_접두사는 허용)
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // non-null assertion 경고 (Supabase 환경변수에서 ! 사용 중)
      "@typescript-eslint/no-non-null-assertion": "warn",
      // console.log 경고 (warn/error는 허용)
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },

  // Prettier 충돌 방지 (반드시 마지막)
  ...compat.extends("prettier"),
];

export default eslintConfig;
