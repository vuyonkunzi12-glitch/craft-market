-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  is_craftsman BOOLEAN DEFAULT false,
  business_name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  craftsman_id UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  bulk_price DECIMAL(10,2),
  min_bulk_quantity INTEGER DEFAULT 10,
  category TEXT,
  images TEXT[],
  stock_quantity INTEGER DEFAULT 0,
  is_bulk_available BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Posts table
CREATE TABLE posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  content TEXT,
  images TEXT[],
  product_id UUID REFERENCES products(id) NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Comments table
CREATE TABLE comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id),
  content TEXT NOT NULL,
  parent_comment_id UUID REFERENCES comments(id) NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Stockists table
CREATE TABLE stockists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  location TEXT,
  contact_email TEXT,
  website TEXT,
  stock_quantity INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Bulk orders table
CREATE TABLE bulk_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  craftsman_id UUID REFERENCES profiles(id),
  quantity INTEGER NOT NULL,
  business_name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_products_craftsman ON products(craftsman_id);
CREATE INDEX idx_posts_user ON posts(user_id);
CREATE INDEX idx_comments_post ON comments(post_id);
CREATE INDEX idx_stockists_product ON stockists(product_id);
CREATE INDEX idx_bulk_orders_product ON bulk_orders(product_id);