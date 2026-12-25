import { defineConfig } from 'eslint/config';

import { base, react } from '@stream-io/js-config/eslint';
import { jest } from '@stream-io/js-config/eslint/jest';
import { reactNative } from '@stream-io/js-config/eslint/react-native';

const testFiles = ['**/__tests__/**', '**/*.test.*', 'package/src/mock-builders/**'];

export default defineConfig(
  base,
  react,
  reactNative,
  jest({ files: testFiles }),
  {
    ignores: [
      // Build outputs and native scaffolding the shared ignores don't cover
      '**/lib/',
      '**/.gradle/',
      '**/vendor/',
      '**/fastlane/',

      // Detox e2e: mock server checkout cloned by `fastlane start_mock_server`, test artifacts
      'examples/E2ETestApp/stream-chat-test-mock-server/',
      'examples/E2ETestApp/artifacts/',
      'examples/E2ETestApp/allure-results/',
      'examples/E2ETestApp/e2e-coverage/',
      'examples/E2ETestApp/e2e_coverage_map.json',
      'examples/E2ETestApp/e2e_selection.json',
      'examples/E2ETestApp/e2e_batch_selection.json',

      // Generated SDK assets
      'package/src/components/docs/',
      'package/src/theme/generated/',

      // Jest snapshots (auto-generated)
      '**/__snapshots__/',
      '**/*.snap',

      // JSON is formatted by Prettier, not linted. Ignored explicitly because the Jest layer's
      // `**/*.test.*` glob would otherwise pick up `package/tsconfig.test.json`.
      '**/*.json',

      // Tooling config files
      '**/*.config.js',
      '**/*.config.cjs',
      '**/*.config.mjs',
      '**/jest-setup.*',

      // Workspaces / dirs not previously in lint scope
      'package/native-package/',
      'package/expo-package/',

      // Perf gauntlet: Node CommonJS scripts, an ES5 probe loaded ahead of the app, and
      // exported baseline trees (with their own sources) under out/
      'perf/gauntlet/',

      // Repo metadata
      '.github/',
      '.husky/',
      'dotgit/',
      '.claude/',
      'ai-docs/',
      'docs/',
    ],
  },
  {
    name: 'chat-rn/settings',
    settings: {
      // `detect` fails to find React from the root config location (React isn't a direct root
      // dep), so we pin to the major version used across all workspaces.
      react: { version: '19' },
    },
  },
  {
    name: 'chat-rn/rules',
    rules: {
      // -- Project conventions.
      'default-case': 'error',
      'import-x/order': [
        'error',
        {
          alphabetize: {
            caseInsensitive: true,
            order: 'asc',
          },
          groups: ['builtin', 'external', 'internal', 'sibling', 'parent', 'index', 'object'],
          'newlines-between': 'always-and-inside-groups',
          pathGroups: [
            {
              group: 'external',
              pattern: 'react*',
              position: 'before',
            },
          ],
          pathGroupsExcludedImportTypes: ['react*'],
        },
      ],
      'no-underscore-dangle': ['error', { allowAfterThis: true }],
      'require-await': 'error',
      '@typescript-eslint/no-invalid-this': 'error',

      // -- React.
      'react/no-unstable-nested-components': 'warn',
      // Reanimated ignores hook dependencies on native and warns when they're passed.
      'no-restricted-syntax': [
        'error',
        {
          message:
            'Reanimated ignores dependencies on native and warns about them. Drop the argument.',
          selector:
            'CallExpression[callee.name=/^(useAnimatedStyle|useDerivedValue|useAnimatedProps|useAnimatedScrollHandler)$/][arguments.length>1]:not([arguments.1.value=null])',
        },
        {
          message:
            'Reanimated ignores dependencies on native and warns about them. Drop the argument.',
          selector: "CallExpression[callee.name='useAnimatedReaction'][arguments.length>2]",
        },
      ],

      // -- Hygiene rules previously enabled via @react-native/eslint-config that we kept after
      // dropping the package -- they catch real footguns.
      'no-bitwise': 'warn',
      'no-extend-native': 'warn',

      // -- Relaxations of the shared config.
      // TODO(js-config): anonymous inline components (memo/forwardRef callbacks, test wrappers)
      // need a `displayName`, which changes runtime output; 19 violations (13 in tests).
      'react/display-name': 'off',
      // TODO(js-config): shadowed names need renaming one by one; 132 violations (99 in tests).
      '@typescript-eslint/no-shadow': 'off',
    },
  },
  {
    name: 'chat-rn/tests',
    files: testFiles,
    rules: {
      // Test components and `renderHook` callbacks call hooks from functions the rule can't
      // recognise as components or hooks.
      'react-hooks/rules-of-hooks': 'off',
    },
  },
  {
    name: 'chat-rn/expo-config-plugins',
    files: ['examples/ExpoMessaging/plugins/**'],
    rules: {
      // Config plugins run in Node at prebuild time and import `@expo/config-plugins`, which
      // `expo` provides.
      'import-x/no-extraneous-dependencies': 'off',
    },
  },
);
