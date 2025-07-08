import mantine from 'eslint-config-mantine';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  ...mantine,
  prettier,
  { ignores: ['**/*.{mjs,cjs,js,d.ts,d.mts}'] },
  {
    files: ['**/*.story.tsx'],
    rules: { 'no-console': 'off' },
  },
  {
    rules: {
      ...mantine.rules,
      'no-console': 'off',
    },
  }
);
