const nodemailer = require('nodemailer');

// ── Transporter (Gmail SMTP) ──────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Gmail App Password
  },
});

const toINR = (usd) => '₹' + Math.round(Number(usd) * 83).toLocaleString('en-IN');

// ── Base email wrapper ────────────────────────────────────────
const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ShopHub</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:30px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e1b4b 0%,#312e81 100%);padding:32px 40px;text-align:center;">
            <h1 style="margin:0;color:#facc15;font-size:28px;font-weight:900;letter-spacing:1px;">🛍️ ShopHub</h1>
            <p style="margin:6px 0 0;color:#c7d2fe;font-size:13px;">Your favourite online store</p>
          </td>
        </tr>

        <!-- Content -->
        <tr><td style="padding:36px 40px;">${content}</td></tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9fafb;padding:24px 40px;text-align:center;border-top:1px solid #e5e7eb;">
            <p style="margin:0;color:#9ca3af;font-size:12px;">© 2026 ShopHub. All rights reserved.</p>
            <p style="margin:6px 0 0;color:#9ca3af;font-size:12px;">
              Free Delivery above ₹500 &nbsp;|&nbsp; 7 Days Easy Return &nbsp;|&nbsp; 24/7 Support
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

// ── Helper: items table ───────────────────────────────────────
const itemsTable = (items = []) => {
  const rows = items.map(item => `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
        <span style="font-weight:600;color:#1f2937;">${item.product_name || item.name}</span>
        <span style="color:#6b7280;font-size:13px;"> × ${item.quantity}</span>
      </td>
      <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;text-align:right;font-weight:700;color:#1f2937;">
        ${toINR(item.price * item.quantity)}
      </td>
    </tr>`).join('');

  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
      <tr>
        <th style="text-align:left;color:#6b7280;font-size:12px;text-transform:uppercase;padding-bottom:8px;border-bottom:2px solid #e5e7eb;">Product</th>
        <th style="text-align:right;color:#6b7280;font-size:12px;text-transform:uppercase;padding-bottom:8px;border-bottom:2px solid #e5e7eb;">Amount</th>
      </tr>
      ${rows}
    </table>`;
};

// ── 1. ORDER CONFIRMED EMAIL ──────────────────────────────────
exports.sendOrderConfirmed = async ({ to, name, order }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;

  const addr = order.shipping_address || {};
  const subtotal  = Number(order.total_amount) + Number(order.discount_amount || 0);
  const discount  = Number(order.discount_amount || 0);
  const shipping  = Number(order.shipping_amount || 0);
  const tax       = Number(order.tax_amount || 0);
  const items     = order.order_items || [];

  const content = `
    <!-- Green success banner -->
    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px 24px;margin-bottom:28px;text-align:center;">
      <p style="font-size:40px;margin:0;">✅</p>
      <h2 style="margin:8px 0 4px;color:#15803d;font-size:22px;">Order Confirmed!</h2>
      <p style="margin:0;color:#166534;font-size:14px;">Thank you ${name}! Your order has been placed successfully.</p>
    </div>

    <!-- Order ID box -->
    <div style="background:#fefce8;border:1px solid #fde68a;border-radius:10px;padding:14px 20px;margin-bottom:24px;display:flex;justify-content:space-between;">
      <div>
        <p style="margin:0;color:#78716c;font-size:12px;text-transform:uppercase;font-weight:600;">Order ID</p>
        <p style="margin:4px 0 0;color:#1c1917;font-weight:800;font-size:18px;letter-spacing:1px;">#${order.id.slice(0,8).toUpperCase()}</p>
      </div>
      <div style="text-align:right;">
        <p style="margin:0;color:#78716c;font-size:12px;text-transform:uppercase;font-weight:600;">Date</p>
        <p style="margin:4px 0 0;color:#1c1917;font-weight:600;">${new Date(order.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</p>
      </div>
    </div>

    <!-- Items -->
    <h3 style="margin:0 0 4px;color:#1f2937;font-size:16px;">Items Ordered</h3>
    ${itemsTable(items)}

    <!-- Totals -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
      <tr>
        <td style="color:#6b7280;padding:5px 0;">Subtotal</td>
        <td style="text-align:right;color:#374151;padding:5px 0;">${toINR(subtotal)}</td>
      </tr>
      ${discount > 0 ? `<tr>
        <td style="color:#16a34a;padding:5px 0;">Discount ${order.coupon_code ? '(' + order.coupon_code + ')' : ''}</td>
        <td style="text-align:right;color:#16a34a;font-weight:600;padding:5px 0;">−${toINR(discount)}</td>
      </tr>` : ''}
      <tr>
        <td style="color:#6b7280;padding:5px 0;">Delivery</td>
        <td style="text-align:right;color:${shipping === 0 ? '#16a34a' : '#374151'};font-weight:${shipping === 0 ? '600' : 'normal'};padding:5px 0;">${shipping === 0 ? 'FREE' : toINR(shipping)}</td>
      </tr>
      <tr>
        <td style="color:#6b7280;padding:5px 0;">GST (18%)</td>
        <td style="text-align:right;color:#374151;padding:5px 0;">${toINR(tax)}</td>
      </tr>
      <tr style="border-top:2px solid #e5e7eb;">
        <td style="color:#111827;font-weight:800;font-size:16px;padding:12px 0 0;">Total Paid</td>
        <td style="text-align:right;color:#d97706;font-weight:800;font-size:18px;padding:12px 0 0;">${toINR(order.total_amount)}</td>
      </tr>
    </table>

    <!-- Shipping address -->
    <div style="background:#f9fafb;border-radius:10px;padding:16px 20px;margin-top:24px;">
      <p style="margin:0 0 8px;color:#374151;font-weight:700;font-size:14px;">📦 Shipping To</p>
      <p style="margin:0;color:#6b7280;font-size:14px;line-height:1.6;">
        ${addr.full_name || ''}<br>
        ${addr.address_line1 || ''}${addr.address_line2 ? ', ' + addr.address_line2 : ''}<br>
        ${addr.city || ''}, ${addr.state || ''} ${addr.postal_code || ''}<br>
        ${addr.country || ''}
      </p>
    </div>

    <!-- Payment method -->
    <div style="background:#eff6ff;border-radius:10px;padding:14px 20px;margin-top:16px;">
      <p style="margin:0;color:#1d4ed8;font-size:14px;">
        💳 <strong>Payment:</strong> ${(order.payment_method || 'COD').toUpperCase()} &nbsp;|&nbsp;
        📦 <strong>Expected Delivery:</strong> 3–5 business days
      </p>
    </div>

    <!-- Track order button -->
    <div style="text-align:center;margin-top:28px;">
      <a href="http://localhost:3000/orders/${order.id}"
         style="display:inline-block;background:#facc15;color:#111827;font-weight:800;font-size:15px;padding:14px 36px;border-radius:50px;text-decoration:none;">
        📦 Track Your Order
      </a>
    </div>

    <p style="text-align:center;margin-top:20px;color:#9ca3af;font-size:13px;">
      Questions? Reply to this email or visit our <a href="http://localhost:3000/contact" style="color:#6366f1;">Help Center</a>
    </p>`;

  await transporter.sendMail({
    from: `"ShopHub 🛍️" <${process.env.EMAIL_USER}>`,
    to,
    subject: `✅ Order Confirmed — #${order.id.slice(0,8).toUpperCase()} | ShopHub`,
    html: baseTemplate(content),
  });
};

// ── 2. ORDER SHIPPED EMAIL ────────────────────────────────────
exports.sendOrderShipped = async ({ to, name, order }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;

  const trackingId = 'SH' + Math.random().toString(36).slice(2,10).toUpperCase();
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 3);
  const deliveryStr = deliveryDate.toLocaleDateString('en-IN', { weekday:'long', day:'2-digit', month:'long' });

  const content = `
    <!-- Shipped banner -->
    <div style="background:linear-gradient(135deg,#eff6ff,#dbeafe);border:1px solid #93c5fd;border-radius:12px;padding:24px;margin-bottom:28px;text-align:center;">
      <p style="font-size:48px;margin:0;">🚚</p>
      <h2 style="margin:10px 0 4px;color:#1d4ed8;font-size:22px;">Your Order is on the Way!</h2>
      <p style="margin:0;color:#1e40af;font-size:14px;">Great news ${name}! Your ShopHub order has been shipped.</p>
    </div>

    <!-- Order + Tracking box -->
    <div style="display:flex;gap:16px;margin-bottom:24px;">
      <div style="flex:1;background:#fefce8;border:1px solid #fde68a;border-radius:10px;padding:16px;text-align:center;">
        <p style="margin:0;color:#78716c;font-size:11px;text-transform:uppercase;font-weight:700;">Order ID</p>
        <p style="margin:6px 0 0;color:#1c1917;font-weight:800;font-size:16px;">#${order.id.slice(0,8).toUpperCase()}</p>
      </div>
      <div style="flex:1;background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:16px;text-align:center;">
        <p style="margin:0;color:#0369a1;font-size:11px;text-transform:uppercase;font-weight:700;">Tracking ID</p>
        <p style="margin:6px 0 0;color:#0c4a6e;font-weight:800;font-size:16px;">${trackingId}</p>
      </div>
    </div>

    <!-- Timeline -->
    <div style="background:#f9fafb;border-radius:12px;padding:20px 24px;margin-bottom:24px;">
      <p style="margin:0 0 16px;color:#374151;font-weight:700;">Delivery Timeline</p>
      ${[
        { icon: '✅', label: 'Order Placed',   done: true  },
        { icon: '✅', label: 'Confirmed',       done: true  },
        { icon: '✅', label: 'Packed',          done: true  },
        { icon: '🚚', label: 'Shipped',         active: true },
        { icon: '🏠', label: 'Out for Delivery',done: false },
        { icon: '🎉', label: 'Delivered',       done: false },
      ].map(step => `
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
          <span style="font-size:20px;width:28px;text-align:center;">${step.icon}</span>
          <span style="font-size:14px;font-weight:${step.active ? '700' : '500'};color:${step.done || step.active ? '#1f2937' : '#9ca3af'};">${step.label}</span>
          ${step.active ? '<span style="background:#dbeafe;color:#1d4ed8;font-size:11px;font-weight:700;padding:2px 10px;border-radius:20px;">NOW</span>' : ''}
        </div>`).join('')}
    </div>

    <!-- Estimated delivery -->
    <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:16px 20px;margin-bottom:24px;text-align:center;">
      <p style="margin:0;color:#166534;font-size:14px;font-weight:600;">
        📅 Expected Delivery: <strong>${deliveryStr}</strong>
      </p>
    </div>

    <!-- Items -->
    <h3 style="margin:0 0 4px;color:#1f2937;font-size:16px;">Items in this Shipment</h3>
    ${itemsTable(order.order_items || [])}

    <!-- Shipping address -->
    <div style="background:#f9fafb;border-radius:10px;padding:16px 20px;margin-top:20px;">
      <p style="margin:0 0 8px;color:#374151;font-weight:700;font-size:14px;">📍 Delivering To</p>
      <p style="margin:0;color:#6b7280;font-size:14px;line-height:1.6;">
        ${(order.shipping_address || {}).full_name || ''}<br>
        ${(order.shipping_address || {}).address_line1 || ''}<br>
        ${(order.shipping_address || {}).city || ''}, ${(order.shipping_address || {}).state || ''} ${(order.shipping_address || {}).postal_code || ''}
      </p>
    </div>

    <!-- Track button -->
    <div style="text-align:center;margin-top:28px;">
      <a href="http://localhost:3000/orders/${order.id}"
         style="display:inline-block;background:#3b82f6;color:#ffffff;font-weight:800;font-size:15px;padding:14px 36px;border-radius:50px;text-decoration:none;">
        🚚 Track Live Order
      </a>
    </div>

    <p style="text-align:center;margin-top:20px;color:#9ca3af;font-size:13px;">
      Need help? <a href="http://localhost:3000/contact" style="color:#6366f1;">Contact Support</a>
    </p>`;

  await transporter.sendMail({
    from: `"ShopHub 🛍️" <${process.env.EMAIL_USER}>`,
    to,
    subject: `🚚 Order Shipped — #${order.id.slice(0,8).toUpperCase()} | ShopHub`,
    html: baseTemplate(content),
  });
};
