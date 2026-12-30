import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Production build separation:
// - `vite build --mode public` (default `npm run build`) compiles ONLY the public storefront
//   with ZERO admin routes, ZERO admin components, ZERO private login URLs, and sourcemap: false.
// - `vite build --mode admin --outDir dist-admin` compiles the private admin-capable build
//   for deployment behind Cloudflare Access / VPN / Reverse Proxy.
// - `vite` (dev server) keeps both storefront and admin routes working seamlessly on localhost.
export default defineConfig(({ command, mode }) => {
  const enableAdminApp = command === 'serve' || mode === 'admin';

  return {
    plugins: [react()],
    define: {
      __ENABLE_ADMIN_APP__: JSON.stringify(enableAdminApp),
    },
    build: {
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('react-router') || id.includes('react-dom') || id.includes(`${'react'}/`)) {
              return 'vendor-react';
            }
            if (id.includes('@reduxjs/toolkit') || id.includes('react-redux')) {
              return 'vendor-redux';
            }
            if (id.includes('gsap') || id.includes('lenis')) {
              return 'vendor-motion';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
          },
        },
      },
    },
  };
})
