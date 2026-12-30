import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// The shell's `_` variable names the invoking executable. It is not application
// configuration and must not be inlined into a generated server bundle.
delete process.env._;

export default defineConfig({
  adapter: cloudflare({ imageService: 'passthrough' }),
  output: 'static',
  session: false,
  markdown: {
    // Plain code blocks: the strict content security policy allows no inline
    // styles, which the default syntax highlighter would emit.
    syntaxHighlight: false
  },
  build: {
    inlineStylesheets: 'never'
  },
  vite: {
    build: {
      assetsInlineLimit: 0,
      sourcemap: false
    }
  }
});
