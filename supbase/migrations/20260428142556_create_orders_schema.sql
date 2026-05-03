/*
  # Sexy Lingerie E-commerce - Orders Schema

  ## Tables
  - `products`: Product catalog with name, description, price, images, sizes
  - `orders`: Customer orders with contact info and delivery details
  - `order_items`: Line items linking orders to products with size and quantity

  ## Security
  - RLS enabled on all tables
  - Products are publicly readable (catalog)
  - Orders can be inserted by anyone (anonymous checkout)
  - Orders are readable/updatable only by authenticated admin users
*/
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Anyone can insert order items" ON order_items;
CREATE POLICY "Enable insert for all users"
ON orders
FOR INSERT
TO public
WITH CHECK (true);
-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'lingerie',
  images text[] NOT NULL DEFAULT '{}',
  sizes text[] NOT NULL DEFAULT '{"XS","S","M","L","XL"}',
  badge text DEFAULT NULL,
  in_stock boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products are publicly readable"
  ON products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  status text NOT NULL DEFAULT 'En attente',
  total numeric(10,2) NOT NULL DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orders_status_check CHECK (status IN ('En attente', 'Livré', 'Annulé'))
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable insert for all users"
ON orders
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "Authenticated users can read orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_image text NOT NULL DEFAULT '',
  size text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric(10,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable insert for all users"
ON order_items
FOR INSERT
TO public
WITH CHECK (true);
CREATE POLICY "Authenticated users can read order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (true);

-- Trigger to update orders.updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed product data
INSERT INTO products (name, description, price, category, images, sizes, badge) VALUES
(
  'Ensemble Dentelle Noir',
  'Ensemble soutien-gorge et culotte en dentelle de Calais. Finitions raffinées avec bande sous-poitrine brodée. Bretelles ajustables pour un confort optimal.',
  89.00,
  'ensemble',
  ARRAY['https://images.pexels.com/photos/6311392/pexels-photo-6311392.jpeg', 'https://images.pexels.com/photos/6311387/pexels-photo-6311387.jpeg'],
  ARRAY['XS','S','M','L','XL'],
  'Bestseller'
),
(
  'Body Satiné Rose',
  'Body en satin doux au toucher. Décolleté en V profond avec fermeture à pressions au niveau de l''entre-jambes. Bretelles réglables.',
  125.00,
  'body',
  ARRAY['https://images.pexels.com/photos/6311389/pexels-photo-6311389.jpeg', 'https://images.pexels.com/photos/6311390/pexels-photo-6311390.jpeg'],
  ARRAY['XS','S','M','L'],
  'Nouveau'
),
(
  'Corset Brodé Or',
  'Corset structuré avec broderies dorées sur fond ivoire. Lacets de serrage au dos pour une silhouette parfaite. 8 baleines souples intégrées.',
  165.00,
  'corset',
  ARRAY['https://images.pexels.com/photos/6311393/pexels-photo-6311393.jpeg', 'https://images.pexels.com/photos/5709661/pexels-photo-5709661.jpeg'],
  ARRAY['S','M','L','XL'],
  NULL
),
(
  'Nuisette Soie Rose Poudré',
  'Nuisette en soie naturelle 100%. Finition en dentelle à l''encolure et aux bretelles. Tombé parfait, légèreté absolue.',
  195.00,
  'nuisette',
  ARRAY['https://images.pexels.com/photos/6311391/pexels-photo-6311391.jpeg', 'https://images.pexels.com/photos/5709660/pexels-photo-5709660.jpeg'],
  ARRAY['XS','S','M','L','XL'],
  'Exclusif'
),
(
  'Ensemble Triangle Brodé',
  'Soutien-gorge triangle et string coordonné. Broderies florales délicates sur tulle transparent. Idéal pour les peaux sensibles.',
  79.00,
  'ensemble',
  ARRAY['https://images.pexels.com/photos/5709659/pexels-photo-5709659.jpeg', 'https://images.pexels.com/photos/6311386/pexels-photo-6311386.jpeg'],
  ARRAY['XS','S','M','L'],
  NULL
),
(
  'Déshabillé Plumes Noir',
  'Déshabillé en satin noir avec garniture de plumes sur le décolleté et les manches. Ceinture tissu incluse. Pièce iconique.',
  215.00,
  'deshabille',
  ARRAY['https://images.pexels.com/photos/5709662/pexels-photo-5709662.jpeg', 'https://images.pexels.com/photos/6311388/pexels-photo-6311388.jpeg'],
  ARRAY['XS','S','M','L','XL'],
  'Collection Premium'
);
