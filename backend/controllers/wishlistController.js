const { supabaseAdmin } = require('../config/supabase');

exports.getWishlist = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('wishlists')
      .select('*, products(id, name, price, compare_price, images, stock, categories(name))')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.addToWishlist = async (req, res, next) => {
  try {
    const { product_id } = req.body;
    const { data, error } = await supabaseAdmin
      .from('wishlists')
      .upsert({ user_id: req.user.id, product_id })
      .select('*, products(id, name, price, images)')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
};

exports.removeFromWishlist = async (req, res, next) => {
  try {
    const { product_id } = req.params;
    const { error } = await supabaseAdmin
      .from('wishlists')
      .delete()
      .eq('user_id', req.user.id)
      .eq('product_id', product_id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    next(err);
  }
};

exports.checkWishlist = async (req, res, next) => {
  try {
    const { product_id } = req.params;
    const { data } = await supabaseAdmin
      .from('wishlists')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('product_id', product_id)
      .single();

    res.json({ inWishlist: !!data });
  } catch (err) {
    res.json({ inWishlist: false });
  }
};
