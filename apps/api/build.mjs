// Bundles the API into dist/main.js. npm packages stay external; workspace packages (@tblp/*) are inlined.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  outfile: 'dist/main.js',
  sourcemap: true,
  plugins: [
    {
      name: 'external-npm',
      setup(b) {
        b.onResolve({ filter: /^[^./]/ }, (args) =>
          args.path.startsWith('@tblp/') ? undefined : { path: args.path, external: true },
        );
      },
    },
  ],
});
