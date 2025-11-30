# Hearth & Home

A bespoke ecommerce platform for home goods, clothing, and furnishings. Built with React, Node.js/Express, and Supabase for a modern, scalable, and cost-effective solution.

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and optimized builds
- **TailwindCSS** for styling
- **React Router** for navigation
- **React Query** for server state management
- **Zustand** for client state (cart, auth)
- **React Hook Form** for form handling

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Supabase** for database and authentication
- **Stripe** for payment processing
- **Zod** for validation
- **JWT** for API authentication

### Database
- **Supabase (PostgreSQL)** with Row Level Security
- Automatic migrations and seed data

### Deployment Options
- **Frontend**: Vercel, Netlify, Cloudflare Pages (free tier)
- **Backend**: Railway, Render, Fly.io (cheap/free tiers)
- **Docker** support for self-hosting

## Project Structure

```
hearth-and-home/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Route pages
│   │   ├── stores/           # Zustand stores
│   │   ├── lib/              # API client, utilities
│   │   └── ...
│   └── ...
├── backend/                  # Express backend
│   ├── src/
│   │   ├── config/           # Environment, Supabase config
│   │   ├── middleware/       # Auth, error handling
│   │   ├── routes/           # API routes
│   │   └── db/               # Migrations, seeds
│   └── ...
├── shared/                   # Shared types
├── docker-compose.yml        # Docker configuration
├── Dockerfile                # Production container
└── ...
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (free tier available)
- Stripe account (for payments, optional for development)

### 1. Clone and Install

```bash
git clone <repository-url>
cd hearth-and-home
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and keys
3. Copy `.env.example` to `.env` and fill in your Supabase credentials

### 3. Configure Environment Variables

```bash
# Root directory
cp .env.example .env

# Frontend
cp frontend/.env.example frontend/.env.local

# Backend
cp backend/.env.example backend/.env
```

Edit the `.env` files with your actual values.

### 4. Set Up Database

Run the database migrations in Supabase:
1. Go to your Supabase project's SQL Editor
2. Copy and run the SQL from `backend/src/db/migrate.ts`

Or use the migration script (requires service key):
```bash
npm run db:migrate
```

Optionally seed with sample data:
```bash
npm run db:seed
```

### 5. Start Development

```bash
# Start both frontend and backend
npm run dev

# Or separately:
npm run dev:frontend  # http://localhost:3000
npm run dev:backend   # http://localhost:4000
```

## Features

### Customer Features
- Product browsing with filtering and search
- Category navigation
- Product detail pages with variants
- Shopping cart (persisted locally)
- Checkout flow with Stripe integration
- User authentication (register, login, forgot password)
- Account management (profile, addresses, orders)
- Order history and tracking
- Wishlist functionality

### Admin Features
- Dashboard with analytics overview
- Product management (CRUD)
- Order management and status updates
- Category management
- Customer management

### Technical Features
- Fully responsive design
- SEO-friendly with meta tags
- Image upload and management
- Rate limiting and security headers
- JWT-based API authentication
- Row Level Security in database
- Stripe webhook handling
- Docker deployment support

## Deployment

### Quick Deploy (Recommended for Low Cost)

#### Frontend on Vercel
1. Connect your GitHub repo to Vercel
2. Set the root directory to `frontend`
3. Add environment variables from `frontend/.env.example`
4. Deploy!

#### Backend on Railway
1. Create a new project on Railway
2. Connect your GitHub repo
3. Set the root directory to `backend`
4. Add environment variables from `backend/.env.example`
5. Deploy!

### Docker Deployment

Build and run with Docker:
```bash
# Build
docker build -t hearth-and-home .

# Run
docker run -p 4000:4000 --env-file .env hearth-and-home
```

Or use Docker Compose:
```bash
docker-compose up -d
```

### Self-Hosting

The Docker setup includes:
- Multi-stage build for optimized images
- Nginx for reverse proxy and static file serving
- Health checks
- Volume mounts for uploads

## Cost Optimization

This stack is designed for minimal hosting costs:

| Service | Free Tier | Paid Starting |
|---------|-----------|---------------|
| Supabase | 500MB DB, 1GB storage | $25/mo |
| Vercel | 100GB bandwidth | $20/mo |
| Railway | $5 free credits | $5/mo |
| Stripe | Pay per transaction | 2.9% + 30¢ |

**Estimated monthly cost for small store: $0-25/month**

## Environment Variables

See `.env.example` for all available configuration options:

- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Public API key
- `SUPABASE_SERVICE_KEY` - Server-side service key
- `JWT_SECRET` - Secret for signing JWT tokens
- `STRIPE_SECRET_KEY` - Stripe API key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signing secret

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Products
- `GET /api/products` - List products (with filters)
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Orders
- `GET /api/orders` - List user's orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order
- `PATCH /api/orders/:id/status` - Update status (admin)

See `backend/src/routes/` for complete API documentation.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - feel free to use this for your own projects!
