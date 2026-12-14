import base from '@stream-io/js-config/prettier';

/** @type {import('prettier').Config} */
export default {
  ...base,
  printWidth: 100,
  jsxSingleQuote: true,
  overrides: [
    {
      files: ['*.md', '*.mdx'],
      options: {
        arrowParens: 'avoid',
        jsxSingleQuote: true,
        printWidth: 120,
        singleQuote: true,
        tabWidth: 2,
        trailingComma: 'all',
      },
    },
  ],
};
