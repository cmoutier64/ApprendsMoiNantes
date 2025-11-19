import js from "@eslint/js";
import globals from "globals";
import pluginReact from "eslint-plugin-react";
import { defineConfig } from "eslint/config";

export default defineConfig([{
        files: ["**/*.{js,mjs,cjs,jsx}"],
        plugins: { js },
        extends: [
            "js/recommended",
            "plugin:react/jsx-runtime" // ← support du nouveau JSX transform
        ],
        languageOptions: {
            globals: {...globals.browser, ...globals.node },
        },
        rules: {
            // Ici tu peux ajouter des règles spécifiques si besoin
            // "react/react-in-jsx-scope": "off" est inutile avec jsx-runtime
        },
    },
    pluginReact.configs.flat.recommended,
]);