const { supabaseAdmin } = require('../config/supabase');

exports.getProducts = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 12, category, search, min_price, max_price, sort = 'created_at'
    } = req.query;

    const from = (page - 1) * limit;
    const to = from + Number(limit) - 1;

    let query = supabaseAdmin
      .from('products')
      .select('*, categories(name, slug)', { count: 'exact' })
      .eq('is_active', true)
      .range(from, to);

    if (category) {
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category);
      if (isUUID) {
        query = query.eq('category_id', category);
      } else {
        const { data: cat } = await supabaseAdmin.from('categories').select('id').eq('slug', category).single();
        if (cat) query = query.eq('category_id', cat.id);
      }
    }
    if (search) {
      // Full-text search with GIN index (O(log n) vs ilike O(n))
      // Falls back to ilike if search_vector not yet indexed
      try {
        query = query.textSearch('search_vector', search, { type: 'plain', config: 'english' });
      } catch {
        query = query.ilike('name', `%${search}%`);
      }
    }
    if (min_price) query = query.gte('price', min_price);
    if (max_price) query = query.lte('price', max_price);
    if (sort === 'price_asc') query = query.order('price', { ascending: true });
    else if (sort === 'price_desc') query = query.order('price', { ascending: false });
    else query = query.order('created_at', { ascending: false });

    const { data, error, count } = await query;
    if (error) return res.status(400).json({ error: error.message });

    res.json({
      products: data,
      total: count,
      page: Number(page),
      pages: Math.ceil(count / limit),
    });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*, categories(name, slug), reviews(id, rating, comment, created_at, user_id)')
      .eq('id', id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Product not found' });

    // Fetch reviewer names separately
    if (data.reviews?.length) {
      const userIds = [...new Set(data.reviews.map(r => r.user_id))];
      const { data: profiles } = await supabaseAdmin
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds);
      const profileMap = {};
      (profiles || []).forEach(p => { profileMap[p.id] = p; });
      data.reviews = data.reviews.map(r => ({ ...r, profiles: profileMap[r.user_id] || null }));
    }

    const avgRating = data.reviews?.length
      ? data.reviews.reduce((sum, r) => sum + r.rating, 0) / data.reviews.length
      : 0;

    res.json({ ...data, avg_rating: avgRating.toFixed(1) });
  } catch (err) {
    next(err);
  }
};

exports.getRecommendations = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin.rpc('get_recommendations', {
      p_product_id: id,
      p_limit: 8,
    });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data || []);
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, compare_price, stock, sku, category_id, images } = req.body;

    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();

    const { data, error } = await supabaseAdmin
      .from('products')
      .insert({ name, description, price, compare_price, stock, sku, category_id, images, slug })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabaseAdmin
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin.from('products').delete().eq('id', id);
    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

exports.createReview = async (req, res, next) => {
  try {
    const { id: product_id } = req.params;
    const { rating, comment } = req.body;
    const user_id = req.user.id;

    const { data, error } = await supabaseAdmin
      .from('reviews')
      .upsert({ product_id, user_id, rating, comment })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
};