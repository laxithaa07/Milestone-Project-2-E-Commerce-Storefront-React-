# NovaCart – E-commerce Storefront

## Overview
NovaCart is a React shopping website that retrieves product information from the Fake Store API. Users can browse products, search and filter the catalog, open product details and manage a shopping basket.

## Features
- Product listing using the Fake Store API.
- Loading, empty and error states.
- Product detail pages and not-found route.
- Search, category filter and price/rating sorting.
- Add to basket, update quantity and remove products.
- Basket item count and subtotal.
- React Router, Context API and localStorage.
- Responsive layout.

## Folder structure
```text
02-ecommerce-storefront/
├── index.html
├── package.json
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── theme.css
    └── store/
        └── BasketContext.jsx
```

## Run in VS Code
1. Install Node.js LTS.
2. Open this project folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the localhost address shown by Vite, normally `http://localhost:5173`.

Internet access is needed for the Fake Store API and remote product images.

## Build check
Run `npm run build` to create the production build in the `dist` folder.
