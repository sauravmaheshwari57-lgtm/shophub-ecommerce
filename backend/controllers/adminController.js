const { supabaseAdmin } = require('../config/supabase');

exports.getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const thisYearStart = new Date(now.getFullYear(), 0, 1).toISOString();

    const [
      { count: totalProducts },
      { count: totalOrders },
      { count: totalUsers },
      { data: allOrders },
      { data: monthOrders },
      { data: yearOrders },
      { count: onWayOrders },
      { count: pendingOrders },
      { count: deliveredOrders },
    ] = await Promise.all([
      supabaseAdmin.from('products').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('orders').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('orders').select('total_amount, created_at, status'),
      supabaseAdmin.from('orders').select('total_amount').eq('payment_status', 'paid').gte('created_at', thisMonthStart),
      supabaseAdmin.from('orders').select('total_amount').eq('payment_status', 'paid').gte('created_at', thisYearStart),
      supabaseAdmin.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'shipped'),
      supabaseAdmin.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabaseAdmin.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'delivered'),
    ]);

    const totalRevenue = (allOrders || []).reduce((s, o) => s + Number(o.total_amount), 0);
    const monthRevenue = (monthOrders || []).reduce((s, o) => s + Number(o.total_amount), 0);
    const yearRevenue = (yearOrders || []).reduce((s, o) => s + Number(o.total_amount), 0);

    // Monthly chart data (last 6 months)
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).toISOString();
      const rev = (allOrders || [])
        .filter(o => o.created_at >= start && o.created_at <= end)
        .reduce((s, o) => s + Number(o.total_amount), 0);
      months.push({
        month: d.toLocaleString('default', { month: 'short' }),
        revenue: Math.round(rev),
        orders: (allOrders || []).filter(o => o.created_at >= start && o.created_at <= end).length,
      });
    }

    // Best selling products
    const { data: orderItems } = await supabaseAdmin
      .from('order_items')
      .select('product_id, product_name, product_image, quantity, price');

    const productSales = {};
    (orderItems || []).forEach(item => {
      if (!productSales[item.product_id]) {
        productSales[item.product_id] = { name: item.product_name, image: item.product_image, qty: 0, revenue: 0 };
      }
      productSales[item.product_id].qty += item.quantity;
      productSales[item.product_id].revenue += item.quantity * item.price;
    });
    const bestSelling = Object.values(productSales).sort((a, b) => b.qty - a.qty).slice(0, 5);

    // Recent orders
    const { data: recentOrders } = await supabaseAdmin
      .from('orders')
      .select('id, total_amount, status, payment_status, created_at, profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(8);

    res.json({
      stats: {
        totalProducts, totalOrders, totalUsers,
        totalRevenue: totalRevenue.toFixed(2),
        monthRevenue: monthRevenue.toFixed(2),
        yearRevenue: yearRevenue.toFixed(2),
        onWayOrders: onWayOrders || 0,
        pendingOrders: pendingOrders || 0,
        deliveredOrders: deliveredOrders || 0,
      },
      monthlyChart: months,
      bestSelling,
      recentOrders: recentOrders || [],
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    // Get profiles
    const { data: profiles } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, phone, role, created_at')
      .order('created_at', { ascending: false });

    // Get emails from auth.users
    const { data: authData } = await supabaseAdmin.auth.admin.listUsers();
    const emailMap = {};
    (authData?.users || []).forEach(u => { emailMap[u.id] = u.email; });

    // Get order count per user
    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('user_id, total_amount');
    const orderMap = {};
    (orders || []).forEach(o => {
      if (!orderMap[o.user_id]) orderMap[o.user_id] = { count: 0, spent: 0 };
      orderMap[o.user_id].count++;
      orderMap[o.user_id].spent += Number(o.total_amount);
    });

    const users = (profiles || []).map(p => ({
      ...p,
      email: emailMap[p.id] || '—',
      orders: orderMap[p.id]?.count || 0,
      totalSpent: (orderMap[p.id]?.spent || 0).toFixed(2),
    }));

    res.json(users);
  } catch (err) {
    next(err);
  }
};

exports.getAllReturns = async (req, res, next) => {
  try {
    const { data: returns } = await supabaseAdmin
      .from('return_orders')
      .select('*, orders(id, total_amount, payment_status, payment_method), profiles(full_name)')
      .order('created_at', { ascending: false });

    res.json(returns || []);
  } catch (err) {
    next(err);
  }
};

exports.updateReturnStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const { data, error } = await supabaseAdmin
      .from('return_orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

// ── Low Stock Alerts ─────────────────────────────────────────
exports.getLowStock = async (req, res, next) => {
  try {
    const threshold = Number(req.query.threshold) || 5;
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('id, name, brand, stock, images, categories(name)')
      .eq('is_active', true)
      .lte('stock', threshold)
      .order('stock', { ascending: true })
      .limit(20);
    if (error) return res.status(400).json({ error: error.message });
    res.json(data || []);
  } catch (err) { next(err); }
};

// ── Payment Transactions ──────────────────────────────────────
exports.getAllTransactions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const from = (page - 1) * limit;
    const to = from + Number(limit) - 1;

    let query = supabaseAdmin
      .from('payment_transactions')
      .select('*, profiles(full_name), orders(id, status)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (status) query = query.eq('status', status);

    const { data, error, count } = await query;
    if (error) return res.status(400).json({ error: error.message });

    // Summary stats
    const { data: stats } = await supabaseAdmin
      .from('payment_transactions')
      .select('status, amount, is_duplicate');

    const summary = {
      total: stats?.length || 0,
      failed: stats?.filter(t => t.status === 'failed').length || 0,
      duplicate: stats?.filter(t => t.is_duplicate).length || 0,
      success: stats?.filter(t => t.status === 'success').length || 0,
      failedAmount: (stats || []).filter(t => t.status === 'failed').reduce((s, t) => s + Number(t.amount), 0),
      duplicateAmount: (stats || []).filter(t => t.is_duplicate).reduce((s, t) => s + Number(t.amount), 0),
    };

    res.json({ transactions: data || [], total: count, pages: Math.ceil(count / limit), summary });
  } catch (err) {
    next(err);
  }
};

// ── Refunds ───────────────────────────────────────────────────
exports.getAllRefunds = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const from = (page - 1) * limit;
    const to = from + Number(limit) - 1;

    let query = supabaseAdmin
      .from('refunds')
      .select('*, profiles(full_name), payment_transactions(gateway_txn_id, bank_reference, payment_method, is_duplicate), orders(id, status)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (status) query = query.eq('status', status);

    const { data, error, count } = await query;
    if (error) return res.status(400).json({ error: error.message });

    // Summary stats
    const { data: allRefunds } = await supabaseAdmin
      .from('refunds')
      .select('status, amount, reason');

    const summary = {
      total: allRefunds?.length || 0,
      pending: allRefunds?.filter(r => r.status === 'pending').length || 0,
      processing: allRefunds?.filter(r => r.status === 'processing').length || 0,
      completed: allRefunds?.filter(r => r.status === 'completed').length || 0,
      totalAmount: (allRefunds || []).reduce((s, r) => s + Number(r.amount), 0),
      completedAmount: (allRefunds || []).filter(r => r.status === 'completed').reduce((s, r) => s + Number(r.amount), 0),
      doubleChargeCount: allRefunds?.filter(r => r.reason === 'double_charge').length || 0,
    };

    res.json({ refunds: data || [], total: count, pages: Math.ceil(count / limit), summary });
  } catch (err) {
    next(err);
  }
};

exports.updateRefundStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, bank_reference, notes } = req.body;
    const updates = {
      status,
      updated_at: new Date().toISOString(),
      ...(bank_reference && { bank_reference }),
      ...(notes && { notes }),
      ...(status === 'completed' && { processed_at: new Date().toISOString() }),
    };
    const { data, error } = await supabaseAdmin
      .from('refunds')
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
