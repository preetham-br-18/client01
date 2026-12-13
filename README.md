# FORGE — Immersive Fitness Commerce Starter

An elegant, dark-cinematic React + TypeScript storefront starter with a Three.js / React Three Fiber hero product scene, responsive layouts, product cards, cart drawer, product detail modal, services sections and a demo product image uploader.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## What is implemented

- Responsive premium storefront UI.
- Interactive 3D supplement jar hero (procedural Three.js geometry; no external model required).
- Product listing, quick view, add-to-cart and cart drawer.
- Demo local image upload that adds a product card for the current browser session.
- Fitness services, brand story and newsletter UI.
- Reduced-motion support and mobile layout.

## What is NOT connected yet

This ZIP is a front-end starter, not a production-ready commerce backend. It does **not** yet connect to the client's Firebase project, persistent admin authentication, Firebase Storage, Cashfree, inventory, email marketing or real order processing. The product uploader currently creates a local object URL only; uploaded content is not persisted. Checkout intentionally shows a demo notice.

Before launch, implement:

1. Firebase Authentication and Firestore with restrictive Security Rules.
2. Admin authorization enforced on the server / custom claims (never trust a frontend role flag).
3. Firebase Storage uploads with file validation, access rules and quota/billing review. GLB/GLTF files need a dedicated model viewer workflow; the current upload is only a UI preview for images.
4. Cashfree order creation and payment verification on a trusted server. Keep the Cashfree secret exclusively server-side; verify payment status and webhook signatures before marking orders paid.
5. Server-side price, stock and booking validation; idempotent payment/webhook handling.
6. Replace demo brand name, imagery, product details, prices, email and policies with client-approved assets and accurate information.

## Notes

- Product photography uses remote Unsplash image URLs for demonstration. Replace with client-approved product photography.
- The 3D jar is a stylized procedural showcase, not a scan of a real uploaded product. For exact packaging, upload a properly prepared GLB/GLTF model and add an admin-managed model pipeline.
- Fonts load from Google Fonts; provide local font files if self-hosting is required.
