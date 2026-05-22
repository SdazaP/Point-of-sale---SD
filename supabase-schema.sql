-- ============================================================
-- ESQUEMA COMPLETO — POS BM Mojitos
-- Ejecutar en el SQL Editor de Supabase (todo a la vez)
-- ============================================================

-- 1. EXTENSIÓN DEL USUARIO (linkeado a Supabase Auth, opcional)
CREATE TYPE user_role AS ENUM ('admin', 'worker');

CREATE TABLE profiles (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  pin        text NOT NULL,
  role       user_role NOT NULL DEFAULT 'worker',
  active     boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. CATEGORÍAS
CREATE TABLE categories (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  slug       text NOT NULL UNIQUE,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. PRODUCTOS
CREATE TABLE products (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name        text NOT NULL,
  description text,
  price       numeric(10,2) NOT NULL CHECK (price >= 0),
  image_url   text,
  active      boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_active  ON products(active);

-- 4. MODIFICADORES / EXTRAS
CREATE TABLE modifiers (
  id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name  text NOT NULL,
  price numeric(10,2) NOT NULL DEFAULT 0 CHECK (price >= 0)
);

CREATE TABLE product_modifiers (
  product_id  uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  modifier_id uuid NOT NULL REFERENCES modifiers(id) ON DELETE CASCADE,
  PRIMARY KEY (product_id, modifier_id)
);

-- 5. ÓRDENES
CREATE TYPE order_status AS ENUM ('open', 'paid', 'cancelled');

CREATE TABLE orders (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status      order_status NOT NULL DEFAULT 'open',
  total       numeric(10,2) NOT NULL DEFAULT 0,
  user_id     uuid REFERENCES profiles(id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  paid_at     timestamptz
);

-- 6. LÍNEAS DE PRODUCTO
CREATE TABLE order_items (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id   uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity   int NOT NULL CHECK (quantity > 0),
  unit_price numeric(10,2) NOT NULL,
  subtotal   numeric(10,2) NOT NULL GENERATED ALWAYS AS (quantity * unit_price) STORED
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- 7. MODIFICADORES POR ITEM
CREATE TABLE order_item_modifiers (
  order_item_id uuid NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  modifier_id   uuid NOT NULL REFERENCES modifiers(id) ON DELETE RESTRICT,
  price         numeric(10,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (order_item_id, modifier_id)
);

-- 8. PAGOS
CREATE TABLE payments (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id       uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
  method         text NOT NULL CHECK (method IN ('cash', 'card', 'transfer')),
  amount         numeric(10,2) NOT NULL CHECK (amount > 0),
  change_amount  numeric(10,2) NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_order ON payments(order_id);

-- ============================================================
-- RLS (Row Level Security)
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE modifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_modifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_item_modifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Login anónimo (PIN) necesita poder leer profiles
CREATE POLICY "anon_read_profiles" ON profiles FOR SELECT USING (true);

-- Admin puede todo; Worker solo SELECT en catálogo
CREATE POLICY "admin_all_categories" ON categories FOR ALL USING (true);
CREATE POLICY "worker_read_categories" ON categories FOR SELECT USING (true);

CREATE POLICY "admin_all_products" ON products FOR ALL USING (true);
CREATE POLICY "worker_read_products" ON products FOR SELECT USING (true);

CREATE POLICY "admin_all_orders" ON orders FOR ALL USING (true);
CREATE POLICY "worker_insert_orders" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "worker_read_own_orders" ON orders FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "admin_all_order_items" ON order_items FOR ALL USING (true);
CREATE POLICY "worker_manage_order_items" ON order_items FOR INSERT WITH CHECK (true);

CREATE POLICY "admin_all_payments" ON payments FOR ALL USING (true);
CREATE POLICY "worker_insert_payments" ON payments FOR INSERT WITH CHECK (true);

-- ============================================================
-- DATOS DE PRUEBA
-- ============================================================
INSERT INTO profiles (name, pin, role) VALUES
  ('Admin', '1234', 'admin'),
  ('Cajero', '0000', 'worker');

INSERT INTO categories (name, slug, sort_order) VALUES
  ('Mojitos Clásicos', 'clasicos', 1),
  ('Mojitos Frutales', 'frutales', 2),
  ('Sin Alcohol', 'sin-alcohol', 3),
  ('Bebidas', 'bebidas', 4);

INSERT INTO products (category_id, name, price, image_url)
SELECT id, 'Mojito Tradicional', 120.00, 'https://images.unsplash.com/photo-1551538827-9c037cb4f1b3?w=200'
FROM categories WHERE slug = 'clasicos';

INSERT INTO products (category_id, name, price, image_url)
SELECT id, 'Mojito de Mango', 140.00, 'https://images.unsplash.com/photo-1621266875450-153a1c0c1c2b?w=200'
FROM categories WHERE slug = 'frutales';

INSERT INTO products (category_id, name, price, image_url)
SELECT id, 'Mojito de Fresa', 140.00, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=200'
FROM categories WHERE slug = 'frutales';

INSERT INTO products (category_id, name, price, image_url)
SELECT id, 'Limonada Natural', 80.00, 'https://images.unsplash.com/photo-1621263762125-b8f2e2b12ad1?w=200'
FROM categories WHERE slug = 'sin-alcohol';

INSERT INTO products (category_id, name, price, image_url)
SELECT id, 'Agua Mineral', 30.00, 'https://images.unsplash.com/photo-1563911892437-1feda0179e1b?w=200'
FROM categories WHERE slug = 'bebidas';

INSERT INTO products (category_id, name, price, image_url)
SELECT id, 'Coca-Cola', 35.00, 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200'
FROM categories WHERE slug = 'bebidas';

-- ============================================================
-- ÓRDENES DE PRUEBA (ventas del día de hoy)
-- ============================================================
-- ============================================================
-- ÓRDENES DE PRUEBA (ventas del día de hoy)
-- ============================================================
DO $$
DECLARE
  admin_id uuid;
  cajero_id uuid;
  prod_clasico uuid;
  prod_fresa uuid;
  prod_mango uuid;
  prod_limon uuid;
  prod_cola uuid;
  order_id uuid;
BEGIN
  SELECT id INTO admin_id FROM profiles WHERE pin = '1234' LIMIT 1;
  SELECT id INTO cajero_id FROM profiles WHERE pin = '0000' LIMIT 1;
  SELECT id INTO prod_clasico FROM products WHERE name = 'Mojito Tradicional' LIMIT 1;
  SELECT id INTO prod_fresa FROM products WHERE name = 'Mojito de Fresa' LIMIT 1;
  SELECT id INTO prod_mango FROM products WHERE name = 'Mojito de Mango' LIMIT 1;
  SELECT id INTO prod_limon FROM products WHERE name = 'Limonada Natural' LIMIT 1;
  SELECT id INTO prod_cola FROM products WHERE name = 'Coca-Cola' LIMIT 1;

  -- Orden 1: Admin, 2 Mojitos Tradicional, efectivo
  INSERT INTO orders (id, status, total, user_id, created_at, paid_at)
    VALUES (gen_random_uuid(), 'paid', 240.00, admin_id, now() - interval '2 hours', now() - interval '2 hours')
    RETURNING id INTO order_id;
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (order_id, prod_clasico, 2, 120.00);
  INSERT INTO payments (order_id, method, amount, change_amount) VALUES (order_id, 'cash', 240.00, 60.00);

  -- Orden 2: Admin, 1 Mojito Fresa, tarjeta
  INSERT INTO orders (id, status, total, user_id, created_at, paid_at)
    VALUES (gen_random_uuid(), 'paid', 140.00, admin_id, now() - interval '1.5 hours', now() - interval '1.5 hours')
    RETURNING id INTO order_id;
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (order_id, prod_fresa, 1, 140.00);
  INSERT INTO payments (order_id, method, amount, change_amount) VALUES (order_id, 'card', 140.00, 0);

  -- Orden 3: Cajero, 3 Mojitos Mango, efectivo
  INSERT INTO orders (id, status, total, user_id, created_at, paid_at)
    VALUES (gen_random_uuid(), 'paid', 420.00, cajero_id, now() - interval '1 hour', now() - interval '1 hour')
    RETURNING id INTO order_id;
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (order_id, prod_mango, 3, 140.00);
  INSERT INTO payments (order_id, method, amount, change_amount) VALUES (order_id, 'cash', 420.00, 80.00);

  -- Orden 4: Cajero, 2 Limonadas, transferencia
  INSERT INTO orders (id, status, total, user_id, created_at, paid_at)
    VALUES (gen_random_uuid(), 'paid', 160.00, cajero_id, now() - interval '40 minutes', now() - interval '40 minutes')
    RETURNING id INTO order_id;
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (order_id, prod_limon, 2, 80.00);
  INSERT INTO payments (order_id, method, amount, change_amount) VALUES (order_id, 'transfer', 160.00, 0);

  -- Orden 5: Admin, 4 Coca-Colas, efectivo
  INSERT INTO orders (id, status, total, user_id, created_at, paid_at)
    VALUES (gen_random_uuid(), 'paid', 140.00, admin_id, now() - interval '20 minutes', now() - interval '20 minutes')
    RETURNING id INTO order_id;
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (order_id, prod_cola, 4, 35.00);
  INSERT INTO payments (order_id, method, amount, change_amount) VALUES (order_id, 'cash', 140.00, 10.00);

  -- Orden 6: Admin, 1 Mojito Tradicional, tarjeta
  INSERT INTO orders (id, status, total, user_id, created_at, paid_at)
    VALUES (gen_random_uuid(), 'paid', 120.00, admin_id, now() - interval '10 minutes', now() - interval '10 minutes')
    RETURNING id INTO order_id;
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (order_id, prod_clasico, 1, 120.00);
  INSERT INTO payments (order_id, method, amount, change_amount) VALUES (order_id, 'card', 120.00, 0);

  -- Orden 7: Cajero, 2 Mojitos Fresa, efectivo
  INSERT INTO orders (id, status, total, user_id, created_at, paid_at)
    VALUES (gen_random_uuid(), 'paid', 280.00, cajero_id, now() - interval '5 minutes', now() - interval '5 minutes')
    RETURNING id INTO order_id;
  INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (order_id, prod_fresa, 2, 140.00);
  INSERT INTO payments (order_id, method, amount, change_amount) VALUES (order_id, 'cash', 280.00, 20.00);
END $$;

-- ============================================================
-- RPC: Resumen de ventas del día
-- ============================================================
CREATE OR REPLACE FUNCTION get_today_summary()
RETURNS TABLE (
  total_revenue numeric,
  total_orders bigint,
  paid_orders bigint,
  avg_ticket numeric,
  total_items_sold bigint
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(o.total), 0)::numeric AS total_revenue,
    COUNT(*)::bigint AS total_orders,
    COUNT(*) FILTER (WHERE o.status = 'paid')::bigint AS paid_orders,
    COALESCE(AVG(o.total) FILTER (WHERE o.status = 'paid'), 0)::numeric AS avg_ticket,
    COALESCE(SUM(oi.quantity) FILTER (WHERE o.status = 'paid'), 0)::bigint AS total_items_sold
  FROM orders o
  LEFT JOIN order_items oi ON oi.order_id = o.id
  WHERE o.created_at >= CURRENT_DATE;
END;
$$;

-- ============================================================
-- RPC: Top productos más vendidos (últimos N días)
-- ============================================================
CREATE OR REPLACE FUNCTION get_top_products(days int DEFAULT 1)
RETURNS TABLE (
  product_id uuid,
  product_name text,
  image_url text,
  total_quantity bigint,
  total_revenue numeric
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.name,
    p.image_url,
    SUM(oi.quantity)::bigint AS total_quantity,
    SUM(oi.subtotal)::numeric AS total_revenue
  FROM order_items oi
  JOIN products p ON p.id = oi.product_id
  JOIN orders o ON o.id = oi.order_id
  WHERE o.status = 'paid'
    AND o.paid_at >= CURRENT_DATE - (days || ' days')::interval
  GROUP BY p.id, p.name, p.image_url
  ORDER BY total_quantity DESC
  LIMIT 20;
END;
$$;

-- ============================================================
-- RPC: Órdenes detalladas por rango de fechas
-- ============================================================
CREATE OR REPLACE FUNCTION get_detailed_orders(
  date_from date DEFAULT CURRENT_DATE,
  date_to date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  order_id uuid,
  created_at timestamptz,
  status text,
  total numeric,
  payment_method text,
  user_name text,
  items json
) LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT
    o.id,
    o.created_at,
    o.status::text,
    o.total,
    p.method AS payment_method,
    pr.name AS user_name,
    COALESCE(
      json_agg(
        json_build_object(
          'product_name', prod.name,
          'quantity', oi.quantity,
          'unit_price', oi.unit_price,
          'subtotal', oi.subtotal
        )
        ORDER BY prod.name
      ) FILTER (WHERE oi.id IS NOT NULL),
      '[]'::json
    ) AS items
  FROM orders o
  LEFT JOIN payments p ON p.order_id = o.id
  LEFT JOIN profiles pr ON pr.id = o.user_id
  LEFT JOIN order_items oi ON oi.order_id = o.id
  LEFT JOIN products prod ON prod.id = oi.product_id
  WHERE o.created_at::date >= date_from
    AND o.created_at::date <= date_to
  GROUP BY o.id, p.method, pr.name
  ORDER BY o.created_at DESC;
END;
$$;
