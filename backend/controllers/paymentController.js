const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { supabaseAdmin } = require('../config/supabase');

exports.createPaymentIntent = async (req, res, next) => {
  try {
    const { order_id } = req.body;

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('total_amount, payment_status')
      .eq('id', order_id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !order) return res.status(404).json({ error: 'Order not found' });
    if (order.payment_status === 'paid') return res.status(400).json({ error: 'Order already paid' });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.total_amount * 100),
      currency: 'usd',
      metadata: { order_id, user_id: req.user.id },
    });

    await supabaseAdmin
      .from('orders')
      .update({ payment_intent_id: paymentIntent.id })
      .eq('id', order_id);

    res.json({ client_secret: paymentIntent.client_secret });
  } catch (err) {
    next(err);
  }
};

exports.webhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  if (event.type === 'payment_intent.succeeded') {
    const { order_id } = event.data.object.metadata;
    await supabaseAdmin
      .from('orders')
      .update({ payment_status: 'paid', status: 'confirmed' })
      .eq('id', order_id);
  }

  if (event.type === 'payment_intent.payment_failed') {
    const { order_id } = event.data.object.metadata;
    await supabaseAdmin
      .from('orders')
      .update({ payment_status: 'unpaid', status: 'pending' })
      .eq('id', order_id);
  }

  res.json({ received: true });
};