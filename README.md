# Artisan Pottery - E-commerce Store

A modern, full-featured pottery e-commerce website built with Next.js 15, Supabase, and Razorpay payment gateway.

## Features

### Customer Features
- **Product Browsing**: Browse pottery products by category with filtering and sorting
- **Product Details**: View detailed product information, images, and customer reviews
- **Shopping Cart**: Add/remove items, update quantities, apply coupon codes
- **User Authentication**: Email/password and Google OAuth sign-in via Supabase
- **Checkout**: Secure checkout with address management
- **Payment**: Razorpay integration for card, UPI, and net banking payments
- **Order History**: View past orders and track order status
- **Product Reviews**: Rate and review purchased products

### Admin Features
- **Dashboard**: Overview of sales, orders, and low stock alerts
- **Product Management**: Add, edit, delete products with inventory tracking
- **Order Management**: View and update order statuses
- **Customer Management**: View customer list and order history
- **Coupon Management**: Create and manage discount codes

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Payment**: Razorpay
- **State Management**: Zustand
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Razorpay account

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/pottery-ecommerce.git
cd pottery-ecommerce
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Update `.env.local` with your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

### Database Setup

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and run the contents of `supabase/schema.sql`
4. This will create all necessary tables, policies, and seed default categories

### Configure Authentication

1. In Supabase Dashboard, go to Authentication > Providers
2. Enable Email provider
3. For Google OAuth:
   - Enable Google provider
   - Add your Google OAuth credentials
   - Add your site URL to the redirect URLs

### Make Yourself Admin

After creating your first account:
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Vercel

Add these in your Vercel project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

## Project Structure

```
pottery-ecommerce/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── admin/             # Admin dashboard pages
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication page
│   │   ├── cart/              # Shopping cart
│   │   ├── checkout/          # Checkout flow
│   │   ├── orders/            # Order history
│   │   └── products/          # Product pages
│   ├── components/            # React components
│   │   ├── admin/             # Admin components
│   │   ├── cart/              # Cart components
│   │   ├── checkout/          # Checkout components
│   │   ├── layout/            # Header, Footer
│   │   ├── products/          # Product components
│   │   └── ui/                # Reusable UI components
│   ├── lib/                   # Utilities and configurations
│   │   ├── supabase/          # Supabase client setup
│   │   └── constants.ts       # App constants
│   ├── store/                 # Zustand stores
│   └── types/                 # TypeScript types
├── supabase/
│   └── schema.sql             # Database schema
├── public/                    # Static assets
└── middleware.ts              # Auth middleware
```

## License

MIT

## Support

For support, please open an issue on GitHub.
