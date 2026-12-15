import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

const foundryGlobals = {
    canvas: 'readonly',
    CONFIG: 'readonly',
    CONST: 'readonly',
    foundry: 'readonly',
    game: 'readonly',
    Hooks: 'readonly',
    ui: 'readonly',
};

export default defineConfig([
    { ignores: ['dist/**', 'node_modules/**', 'docs/**', 'coverage/**'] },
    {
        files: ['**/*.js', '**/*.mjs'],
        plugins: { js },
        extends: ['js/recommended'],
        languageOptions: {
            ecmaVersion: 2024,
            sourceType: 'module',
        },
        rules: {
            'max-len': ['error', { code: 120, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true }],
            'no-unused-vars': ['error', { args: 'none' }],
            'prefer-const': 'error',
            'no-var': 'error',
            eqeqeq: ['error', 'always'],
            quotes: ['error', 'single', { avoidEscape: true }],
            semi: ['error', 'always'],
            indent: ['error', 4, { SwitchCase: 1 }],
        },
    },
    {
        files: ['src/**/*.js'],
        languageOptions: { globals: { ...globals.browser, ...foundryGlobals } },
    },
    {
        files: ['script/**/*.mjs', '*.config.js'],
        languageOptions: { globals: globals.node },
    },
    {
        files: ['test/**/*.js'],
        languageOptions: { globals: { ...globals.browser, ...globals.node, ...foundryGlobals } },
    },
]);
