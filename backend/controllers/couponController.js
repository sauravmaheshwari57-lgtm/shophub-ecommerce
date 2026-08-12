const { supabaseAdmin } = require('../config/supabase');

exports.applyCoupon = async (req, res) => {
  try {
    const { code, cart_total } = req.body; // cart_total in USD

    if (!code) return res.status(400).json({ error: 'Coupon code required' });

    const { data: coupon, error } = await supabaseAdmin
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase().trim())
      .eq('is_active', true)
      .single();

    if (error || !coupon) return res.status(404).json({ error: 'Invalid coupon code' });

    const now = new Date();
    if (coupon.valid_until && new Date(coupon.valid_until) < now)
      return res.status(400).json({ error: 'Coupon has expired' });
    if (coupon.valid_from && new Date(coupon.valid_from) > now)
      return res.status(400).json({ error: 'Coupon is not yet active' });
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses)
      return res.status(400).json({ error: 'Coupon usage limit reached' });
    if (cart_total < coupon.min_order_amount)
      return res.status(400).json({
        error: `Minimum order ₹${Math.round(coupon.min_order_amount * 83)} required for this coupon`,
      });

    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (cart_total * coupon.discount_value) / 100;
      if (coupon.max_discount) discount = Math.min(discount, coupon.max_discount);
    } else {
      discount = coupon.discount_value;
    }
    discount = Math.min(discount, cart_total); // can't discount more than total

    res.json({
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      discount_amount: Number(discount.toFixed(2)), // USD
      discount_inr: Math.round(discount * 83),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCoupons = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createCoupon = async (req, res) => {
  try {
    const { code, description, discount_type, discount_value, min_order_amount, max_discount, max_uses, valid_until } = req.body;
    const { data, error } = await supabaseAdmin
      .from('coupons')
      .insert({
        code: code.toUpperCase().trim(),
        description,
        discount_type,
        discount_value,
        min_order_amount: min_order_amount || 0,
        max_discount: max_discount || null,
        max_uses: max_uses || null,
        valid_until: valid_until || null,
        is_active: true,
      })
      .select()
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('coupons')
      .update(req.body)
      .eq('id', id)
      .select()
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;
    await supabaseAdmin.from('coupons').delete().eq('id', id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
