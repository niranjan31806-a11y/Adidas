# adidas Storefront (React)

A professional, interactive e-commerce frontend built with **React**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Lucide Icons**, and **Supabase**.

Designed with a disciplined monochrome palette, zero gradient colors, clean `Inter` typography, and crisp understated animations on every interaction.

## Features

- **Separated Product Categories & Pagination**: Footwear, Men's T-Shirts, Women's T-Shirts, and Jackets — plus live filtering (gender, price ceiling in `₹`, in-stock only), sorting, bottom page navigation, and real-time search overlay.
- **Dedicated Product Detail Page**: Studio photography, visible color swatch switching, size selector, stock status, loyalty points eligibility badge, **Add to Bag**, **Buy Now & Checkout**, **Specifications & Fit**, **Customer Reviews**, and **Related Products**.
- **Verified Customer Reviews**: Star rating distribution bars, star filtering, sorting, helpful vote toggle, and a publishable review form.
- **Separate Customer & Admin Login Pages**:
  - **Customer Login / Sign Up** — powered by **Supabase Auth**, including a **Forgot password?** flow.
  - **Admin Login** — dedicated administrator sign-in page (promote your own admin account in Supabase `public.profiles`).
- **Customer Dashboard & Editable Profile Details**: Hover-expandable left sidebar with **Profile Details**, **Loyalty Points**, **adidas Wallet**, **Orders**, **Saved Wishlist**, **My Reviews**, and **Settings** (Account Settings, Privacy & Security, Help Panel).
- **Loyalty Points Management**: Earn **+50 points** on every purchase above **₹1,000**. Redeem points at checkout (`1 point = ₹1` discount).
- **adidas Wallet**: Balance card, quick top-up buttons (`+₹500`, `+₹1,000`, `+₹2,500`, `+₹5,000`), transaction history, and one-click checkout payment.
- **Clean Full-Page Checkout**: Contact & shipping details (pre-filled from profile), delivery method, promo codes (`ADIDAS15`, `WELCOME500`), loyalty points toggle, and 4 payment options (**adidas Wallet**, **Credit/Debit Card**, **UPI**, **Cash on Delivery**).
- **Admin Console**: Hover-expandable left sidebar with **Dashboard** (pictorial SVG revenue charts + all user activities), **Overview**, **Inventory** (stock controls, add/edit/delete products, custom categories, interactive **Image Cropper** uploading directly to the `adidas_images` Supabase Storage bucket), **Orders**, **Customers & Points**, **Reviews**, **Activity Log**, and **Settings**.

## Running Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Supabase Setup

1. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Run `supabase/schema.sql`, `supabase/seed.sql`, and `supabase/storage_adidas_images.sql` in the Supabase SQL Editor.
