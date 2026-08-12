const { supabaseAdmin } = require('../config/supabase');
const { sendOrderConfirmed, sendOrderShipped } = require('../services/emailService');

exports.createOrder = async (req, res, next) => {
  try {
    const { shipping_address, notes, coupon_code } = req.body;
    const user_id = req.user.id;

    // ACID transaction via Postgres stored function
    const { data: result, error } = await supabaseAdmin.rpc('place_order_atomic', {
      p_user_id: user_id,
      p_shipping_address: shipping_address,
      p_notes: notes || null,
    });

    if (error) return res.status(400).json({ error: error.message });

    let discountAmount = 0;

    // Apply coupon discount if provided
    if (coupon_code) {
      const { data: coupon } = await supabaseAdmin
        .from('coupons')
        .select('*')
        .eq('code', coupon_code.toUpperCase().trim())
        .eq('is_active', true)
        .single();

      if (coupon) {
        const cartTotal = Number(result.total_amount);
        if (coupon.discount_type === 'percentage') {
          discountAmount = (cartTotal * coupon.discount_value) / 100;
          if (coupon.max_discount) discountAmount = Math.min(discountAmount, coupon.max_discount);
        } else {
          discountAmount = coupon.discount_value;
        }
        discountAmount = Math.min(discountAmount, cartTotal);

        // Apply discount to order
        await supabaseAdmin.from('orders').update({
          total_amount: Math.max(0, cartTotal - discountAmount).toFixed(2),
          coupon_code,
          discount_amount: discountAmount.toFixed(2),
        }).eq('id', result.id);

        // Increment coupon usage
        await supabaseAdmin.from('coupons')
          .update({ used_count: coupon.used_count + 1 })
          .eq('id', coupon.id);
      }
    }

    // Insert order placed event
    await supabaseAdmin.from('order_events').insert({
      order_id: result.id, status: 'pending', note: 'Order placed successfully',
    });

    // Fetch full order to return to client
    const { data: order } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', result.id)
      .single();

    // Send order confirmation email (non-blocking)
    if (order && req.user.email) {
      sendOrderConfirmed({
        to: req.user.email,
        name: req.user.full_name || req.user.email.split('@')[0],
        order,
      }).catch(() => {});
    }

    res.status(201).json(order || result);
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Order not found' });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const from = (page - 1) * limit;
    const to = from + Number(limit) - 1;

    let query = supabaseAdmin
      .from('orders')
      .select('*, order_items(*), profiles(full_name)', { count: 'exact' })
      .range(from, to)
      .order('created_at', { ascending: false });

    if (status) query = query.eq('status', status);

    const { data, error, count } = await query;
    if (error) return res.status(400).json({ error: error.message });

    res.json({ orders: data, total: count, page: Number(page), pages: Math.ceil(count / limit) });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, payment_status, note } = req.body;

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ status, payment_status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });

    // Insert tracking event
    if (status) {
      await supabaseAdmin.from('order_events').insert({
        order_id: id, status,
        note: note || `Order status updated to ${status}`,
      });
    }

    // Send shipped email when status becomes 'shipped'
    if (status === 'shipped') {
      const { data: fullOrder } = await supabaseAdmin
        .from('orders')
        .select('*, order_items(*), profiles(full_name, email)')
        .eq('id', id)
        .single();
      if (fullOrder?.profiles?.email) {
        sendOrderShipped({
          to: fullOrder.profiles.email,
          name: fullOrder.profiles.full_name || fullOrder.profiles.email.split('@')[0],
          order: fullOrder,
        }).catch(() => {});
      }
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.getOrderEvents = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('order_events')
      .select('*')
      .eq('order_id', id)
      .order('created_at', { ascending: true });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data || []);
  } catch (err) {
    next(err);
  }
};