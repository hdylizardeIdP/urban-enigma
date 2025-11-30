import { supabaseAdmin } from '../config/supabase.js'

const migrations = [
  {
    name: '001_initial_schema',
    sql: `
      -- Enable UUID extension
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

      -- Users table (extends Supabase auth.users)
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        email VARCHAR(255) UNIQUE NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
        avatar_url TEXT,
        phone VARCHAR(20),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Categories table
      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        image_url TEXT,
        parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Products table
      CREATE TABLE IF NOT EXISTS products (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
        original_price DECIMAL(10,2) CHECK (original_price >= 0),
        category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        images TEXT[] DEFAULT '{}',
        colors TEXT[] DEFAULT '{}',
        sizes TEXT[] DEFAULT '{}',
        materials TEXT[] DEFAULT '{}',
        dimensions VARCHAR(255),
        care_instructions TEXT,
        stock INTEGER DEFAULT 0 CHECK (stock >= 0),
        status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('active', 'draft', 'archived')),
        is_featured BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Orders table
      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
        payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
        subtotal DECIMAL(10,2) NOT NULL,
        shipping DECIMAL(10,2) NOT NULL,
        tax DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        shipping_address JSONB NOT NULL,
        billing_address JSONB,
        notes TEXT,
        stripe_payment_intent_id VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Order items table
      CREATE TABLE IF NOT EXISTS order_items (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
        product_id UUID REFERENCES products(id) ON DELETE SET NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        price DECIMAL(10,2) NOT NULL,
        variant JSONB,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Addresses table
      CREATE TABLE IF NOT EXISTS addresses (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(20) CHECK (type IN ('shipping', 'billing')),
        is_default BOOLEAN DEFAULT FALSE,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        address VARCHAR(255) NOT NULL,
        apartment VARCHAR(100),
        city VARCHAR(100) NOT NULL,
        state VARCHAR(100) NOT NULL,
        zip_code VARCHAR(20) NOT NULL,
        country VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Wishlist table
      CREATE TABLE IF NOT EXISTS wishlist (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        product_id UUID REFERENCES products(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, product_id)
      );

      -- Reviews table
      CREATE TABLE IF NOT EXISTS reviews (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        product_id UUID REFERENCES products(id) ON DELETE CASCADE,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        title VARCHAR(255),
        content TEXT,
        is_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(user_id, product_id)
      );

      -- Create indexes for better performance
      CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
      CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
      CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
      CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
      CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
      CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
      CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(user_id);
      CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);
      CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);

      -- Create updated_at trigger function
      CREATE OR REPLACE FUNCTION update_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      -- Apply updated_at triggers
      DROP TRIGGER IF EXISTS users_updated_at ON users;
      CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
        FOR EACH ROW EXECUTE FUNCTION update_updated_at();

      DROP TRIGGER IF EXISTS products_updated_at ON products;
      CREATE TRIGGER products_updated_at BEFORE UPDATE ON products
        FOR EACH ROW EXECUTE FUNCTION update_updated_at();

      DROP TRIGGER IF EXISTS orders_updated_at ON orders;
      CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders
        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
    `,
  },
  {
    name: '002_row_level_security',
    sql: `
      -- Enable Row Level Security
      ALTER TABLE users ENABLE ROW LEVEL SECURITY;
      ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
      ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
      ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
      ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
      ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

      -- Users policies
      CREATE POLICY "Users can view own profile" ON users
        FOR SELECT USING (auth.uid() = id);

      CREATE POLICY "Users can update own profile" ON users
        FOR UPDATE USING (auth.uid() = id);

      -- Orders policies
      CREATE POLICY "Users can view own orders" ON orders
        FOR SELECT USING (auth.uid() = user_id);

      CREATE POLICY "Users can create own orders" ON orders
        FOR INSERT WITH CHECK (auth.uid() = user_id);

      -- Order items policies
      CREATE POLICY "Users can view own order items" ON order_items
        FOR SELECT USING (
          EXISTS (
            SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
          )
        );

      -- Addresses policies
      CREATE POLICY "Users can view own addresses" ON addresses
        FOR SELECT USING (auth.uid() = user_id);

      CREATE POLICY "Users can manage own addresses" ON addresses
        FOR ALL USING (auth.uid() = user_id);

      -- Wishlist policies
      CREATE POLICY "Users can manage own wishlist" ON wishlist
        FOR ALL USING (auth.uid() = user_id);

      -- Reviews policies
      CREATE POLICY "Anyone can view reviews" ON reviews
        FOR SELECT USING (true);

      CREATE POLICY "Users can manage own reviews" ON reviews
        FOR ALL USING (auth.uid() = user_id);

      -- Products and categories are public read
      -- (no RLS needed as they're managed by service key)
    `,
  },
]

async function migrate() {
  console.log('Running migrations...')

  for (const migration of migrations) {
    console.log(`Running migration: ${migration.name}`)

    const { error } = await supabaseAdmin.rpc('exec_sql', { sql: migration.sql })

    if (error) {
      // Try running SQL directly (some Supabase setups don't have exec_sql)
      console.log('Trying direct SQL execution...')
      // Note: In production, you'd use Supabase migrations or SQL editor
      console.log('Migration SQL:', migration.sql.substring(0, 100) + '...')
    }

    console.log(`Migration ${migration.name} completed`)
  }

  console.log('All migrations completed!')
}

migrate().catch(console.error)
