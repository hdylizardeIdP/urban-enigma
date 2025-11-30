import { supabaseAdmin } from '../config/supabase.js'

const categories = [
  {
    name: 'Furniture',
    slug: 'furniture',
    description: 'Timeless furniture pieces for every room',
    image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=400&fit=crop',
    sort_order: 1,
  },
  {
    name: 'Textiles',
    slug: 'textiles',
    description: 'Soft fabrics and cozy comfort for your home',
    image_url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&h=400&fit=crop',
    sort_order: 2,
  },
  {
    name: 'Decor',
    slug: 'decor',
    description: 'Finishing touches that make a house a home',
    image_url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&h=400&fit=crop',
    sort_order: 3,
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    description: 'Comfortable and stylish home attire',
    image_url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=400&fit=crop',
    sort_order: 4,
  },
]

async function seed() {
  console.log('Seeding database...')

  // Seed categories
  console.log('Seeding categories...')
  const { data: insertedCategories, error: catError } = await supabaseAdmin
    .from('categories')
    .upsert(categories, { onConflict: 'slug' })
    .select()

  if (catError) {
    console.error('Error seeding categories:', catError)
    return
  }

  console.log(`Inserted ${insertedCategories?.length || 0} categories`)

  // Get category IDs
  const categoryMap = new Map(insertedCategories?.map((c) => [c.slug, c.id]) || [])

  // Seed products
  const products = [
    {
      name: 'Linen Blend Armchair',
      slug: 'linen-blend-armchair',
      description: 'A beautifully crafted armchair featuring a solid oak frame and premium linen blend upholstery. The timeless design combines comfort with elegance.',
      price: 599,
      original_price: 749,
      category_id: categoryMap.get('furniture'),
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=1000&fit=crop'],
      colors: ['Natural', 'Charcoal', 'Sage'],
      materials: ['Linen blend fabric', 'Solid oak frame', 'High-density foam'],
      dimensions: 'W: 75cm x D: 80cm x H: 85cm',
      care_instructions: 'Professional cleaning recommended.',
      stock: 15,
      status: 'active',
      is_featured: true,
    },
    {
      name: 'Woven Cotton Throw Blanket',
      slug: 'woven-cotton-throw-blanket',
      description: 'Handwoven from 100% organic cotton, this throw blanket adds warmth and texture to any space.',
      price: 89,
      category_id: categoryMap.get('textiles'),
      images: ['https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=800&h=1000&fit=crop'],
      colors: ['Cream', 'Terracotta', 'Sage'],
      materials: ['100% organic cotton'],
      dimensions: '130cm x 180cm',
      care_instructions: 'Machine wash cold, tumble dry low.',
      stock: 42,
      status: 'active',
      is_featured: true,
    },
    {
      name: 'Ceramic Vase Set',
      slug: 'ceramic-vase-set',
      description: 'Set of three handcrafted ceramic vases in varying sizes. Each piece is unique with subtle variations.',
      price: 129,
      category_id: categoryMap.get('decor'),
      images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&h=1000&fit=crop'],
      colors: ['White', 'Sand', 'Charcoal'],
      materials: ['Handcrafted ceramic'],
      dimensions: 'Small: 10cm, Medium: 15cm, Large: 20cm',
      care_instructions: 'Hand wash only.',
      stock: 28,
      status: 'active',
      is_featured: false,
    },
    {
      name: 'Organic Cotton Robe',
      slug: 'organic-cotton-robe',
      description: 'Luxuriously soft organic cotton robe with waffle texture. Perfect for lounging at home.',
      price: 145,
      category_id: categoryMap.get('clothing'),
      images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&h=1000&fit=crop'],
      colors: ['White', 'Grey', 'Navy'],
      sizes: ['S', 'M', 'L', 'XL'],
      materials: ['100% organic cotton'],
      care_instructions: 'Machine wash warm, tumble dry medium.',
      stock: 35,
      status: 'active',
      is_featured: true,
    },
    {
      name: 'Walnut Side Table',
      slug: 'walnut-side-table',
      description: 'Minimalist side table crafted from solid American walnut. Features clean lines and a warm natural finish.',
      price: 349,
      category_id: categoryMap.get('furniture'),
      images: ['https://images.unsplash.com/photo-1499933374294-4584851497cc?w=800&h=1000&fit=crop'],
      colors: ['Natural Walnut'],
      materials: ['Solid American walnut', 'Steel legs'],
      dimensions: 'W: 45cm x D: 45cm x H: 55cm',
      care_instructions: 'Wipe with dry cloth. Avoid direct sunlight.',
      stock: 12,
      status: 'active',
      is_featured: false,
    },
    {
      name: 'Linen Duvet Cover',
      slug: 'linen-duvet-cover',
      description: 'Stonewashed linen duvet cover that gets softer with every wash. Breathable and temperature-regulating.',
      price: 249,
      category_id: categoryMap.get('textiles'),
      images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=1000&fit=crop'],
      colors: ['White', 'Natural', 'Dusty Rose', 'Ocean Blue'],
      sizes: ['Twin', 'Full/Queen', 'King'],
      materials: ['100% European linen'],
      care_instructions: 'Machine wash cold, tumble dry low.',
      stock: 25,
      status: 'active',
      is_featured: false,
    },
    {
      name: 'Brass Table Lamp',
      slug: 'brass-table-lamp',
      description: 'Elegant brass table lamp with linen shade. Provides warm ambient lighting.',
      price: 189,
      original_price: 229,
      category_id: categoryMap.get('decor'),
      images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=1000&fit=crop'],
      colors: ['Antique Brass', 'Polished Brass'],
      materials: ['Solid brass', 'Linen shade'],
      dimensions: 'Base: 15cm, Height: 45cm',
      care_instructions: 'Dust with soft cloth.',
      stock: 18,
      status: 'active',
      is_featured: true,
    },
    {
      name: 'Cashmere Lounge Set',
      slug: 'cashmere-lounge-set',
      description: 'Ultra-soft cashmere blend lounge set featuring a relaxed fit top and matching pants.',
      price: 295,
      category_id: categoryMap.get('clothing'),
      images: ['https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&h=1000&fit=crop'],
      colors: ['Oatmeal', 'Charcoal', 'Blush'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      materials: ['70% cashmere, 30% silk'],
      care_instructions: 'Dry clean only.',
      stock: 20,
      status: 'active',
      is_featured: false,
    },
  ]

  console.log('Seeding products...')
  const { data: insertedProducts, error: prodError } = await supabaseAdmin
    .from('products')
    .upsert(products, { onConflict: 'slug' })
    .select()

  if (prodError) {
    console.error('Error seeding products:', prodError)
    return
  }

  console.log(`Inserted ${insertedProducts?.length || 0} products`)

  console.log('Seeding completed!')
}

seed().catch(console.error)
