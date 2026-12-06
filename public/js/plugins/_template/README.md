# Adding a New Standalone Module to the Hub

1. Duplicate `public/js/plugins/_template/` to `public/js/plugins/<your-module>/`.
2. Update `id`, DOM rendering, and store subscriptions in `index.js`, and keep module-scoped CSS inside `styles.css` using variables from `public/css/tokens.css`.
3. Register one entry in `public/js/plugins/manifest.js`:

```js
export const PLUGINS = [
  {
    id: 'your-module',
    entry: './plugins/your-module/index.js',
    styles: './js/plugins/your-module/styles.css',
    enabled: true
  }
];
```

4. Run `npm run release` to stamp cache-busting hashes and rebuild the production GitHub Pages / Netlify bundle.
