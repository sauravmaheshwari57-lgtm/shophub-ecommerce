const { supabaseAdmin } = require('../config/supabase');

exports.getCart = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('cart_items')
      .select('*, products(id, name, price, images, stock)')
      .eq('user_id', req.user.id);

    if (error) return res.status(400).json({ error: error.message });

    const total = data.reduce((sum, item) => sum + item.products.price * item.quantity, 0);
    res.json({ items: data, total: total.toFixed(2) });
  } catch (err) {
    next(err);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    const { data: product } = await supabaseAdmin
      .from('products')
      .select('stock')
      .eq('id', product_id)
      .single();

    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (product.stock < quantity) return res.status(400).json({ error: 'Insufficient stock' });

    const { data: existing } = await supabaseAdmin
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', req.user.id)
      .eq('product_id', product_id)
      .single();

    let data, error;
    if (existing) {
      ({ data, error } = await supabaseAdmin
        .from('cart_items')
        .update({ quantity: existing.quantity + quantity, updated_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select('*, products(id, name, price, images)')
        .single());
    } else {
      ({ data, error } = await supabaseAdmin
        .from('cart_items')
        .insert({ user_id: req.user.id, product_id, quantity })
        .select('*, products(id, name, price, images)')
        .single());
    }

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    if (quantity < 1) {
      const { error } = await supabaseAdmin
        .from('cart_items')
        .delete()
        .eq('id', id)
        .eq('user_id', req.user.id);
      if (error) return res.status(400).json({ error: error.message });
      return res.json({ message: 'Item removed from cart' });
    }

    const { data, error } = await supabaseAdmin
      .from('cart_items')
      .update({ quantity, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select('*, products(id, name, price, images)')
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('id', id)
      .eq('user_id', req.user.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Item removed from cart' });
  } catch (err) {
    next(err);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    const { error } = await supabaseAdmin
      .from('cart_items')
      .delete()
      .eq('user_id', req.user.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    next(err);
  }
};