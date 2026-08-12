const toINR = (usd) => '₹' + Math.round(Number(usd) * 83).toLocaleString('en-IN')

export function printInvoice(order) {
  const addr = order.shipping_address || {}
  const subtotalUSD = Number(order.total_amount) + Number(order.discount_amount || 0)
  const discountUSD = Number(order.discount_amount || 0)
  const shippingUSD = Number(order.shipping_amount || 0)
  const taxUSD = Number(order.tax_amount || 0)

  const rows = (order.order_items || []).map(item => `
    <tr>
      <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;">${item.product_name}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;text-align:center;">${item.quantity}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;text-align:right;">${toINR(item.price)}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600;">${toINR(item.price * item.quantity)}</td>
    </tr>`).join('')

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice #${order.id.slice(0,8).toUpperCase()}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: Arial, sans-serif; color:#333; background:#fff; padding:40px; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:40px; }
    .logo { font-size:28px; font-weight:900; color:#f59e0b; letter-spacing:-1px; }
    .logo span { color:#1f2937; }
    .invoice-title { text-align:right; }
    .invoice-title h2 { font-size:22px; color:#6b7280; font-weight:400; }
    .invoice-title .number { font-size:18px; font-weight:700; color:#111; margin-top:4px; }
    .invoice-title .date { font-size:13px; color:#9ca3af; margin-top:4px; }
    .divider { border:none; border-top:2px solid #fbbf24; margin:20px 0; }
    .grid { display:grid; grid-template-columns:1fr 1fr; gap:30px; margin-bottom:30px; }
    .section-title { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:#9ca3af; margin-bottom:8px; }
    .section-val { font-size:14px; color:#374151; line-height:1.7; }
    .section-val strong { color:#111; font-size:15px; }
    table { width:100%; border-collapse:collapse; margin-bottom:20px; }
    thead tr { background:#fef3c7; }
    thead th { padding:10px 8px; text-align:left; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; color:#6b7280; }
    thead th:not(:first-child) { text-align:right; }
    thead th:nth-child(2) { text-align:center; }
    .totals { width:280px; margin-left:auto; }
    .totals table { margin:0; }
    .totals td { padding:6px 8px; font-size:14px; color:#6b7280; }
    .totals td:last-child { text-align:right; font-weight:500; }
    .totals .discount td { color:#16a34a; }
    .totals .grand td { font-size:16px; font-weight:800; color:#111; border-top:2px solid #e5e7eb; padding-top:10px; }
    .badge { display:inline-block; background:#fef3c7; color:#92400e; font-size:11px; font-weight:700; padding:3px 10px; border-radius:20px; margin-bottom:6px; }
    .gst-note { font-size:11px; color:#9ca3af; margin-top:4px; }
    .footer { margin-top:40px; text-align:center; font-size:12px; color:#9ca3af; border-top:1px solid #f0f0f0; padding-top:20px; }
    .footer strong { color:#f59e0b; }
    @media print {
      body { padding:20px; }
      button { display:none !important; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">Shop<span>Hub</span></div>
      <div style="font-size:12px;color:#9ca3af;margin-top:6px;">shophub.in | support@shophub.in</div>
      <div style="font-size:12px;color:#9ca3af;">GST No: 27AABCS1429B1Z1</div>
    </div>
    <div class="invoice-title">
      <div class="badge">TAX INVOICE</div>
      <div class="number">Order #${order.id.slice(0,8).toUpperCase()}</div>
      <div class="date">Date: ${new Date(order.created_at).toLocaleDateString('en-IN', {day:'2-digit',month:'long',year:'numeric'})}</div>
      <div class="date" style="margin-top:4px;">
        Status: <strong style="color:${order.status==='delivered'?'#16a34a':'#d97706'}">${order.status?.toUpperCase()}</strong>
      </div>
    </div>
  </div>

  <hr class="divider">

  <div class="grid">
    <div>
      <div class="section-title">Bill To</div>
      <div class="section-val">
        <strong>${addr.full_name || '—'}</strong><br>
        ${addr.phone ? addr.phone + '<br>' : ''}
        ${addr.address_line1 || ''}<br>
        ${addr.address_line2 ? addr.address_line2 + '<br>' : ''}
        ${addr.city || ''}, ${addr.state || ''} ${addr.postal_code || ''}<br>
        ${addr.country || ''}
      </div>
    </div>
    <div>
      <div class="section-title">Payment Info</div>
      <div class="section-val">
        <strong>${(order.payment_method || 'COD').toUpperCase()}</strong><br>
        Status: ${order.payment_status || 'Pending'}<br>
        ${order.coupon_code ? 'Coupon: <strong>' + order.coupon_code + '</strong><br>' : ''}
        7 Days Easy Return Policy
      </div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Product</th>
        <th style="text-align:center">Qty</th>
        <th style="text-align:right">Unit Price</th>
        <th style="text-align:right">Total</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="totals">
    <table>
      <tr><td>Subtotal</td><td>${toINR(subtotalUSD)}</td></tr>
      ${shippingUSD === 0 ? '<tr><td>Delivery</td><td style="color:#16a34a;font-weight:700;">FREE</td></tr>' : `<tr><td>Delivery</td><td>${toINR(shippingUSD)}</td></tr>`}
      <tr><td>GST (18%)</td><td>${toINR(taxUSD)}</td></tr>
      ${discountUSD > 0 ? `<tr class="discount"><td>Discount (${order.coupon_code})</td><td>−${toINR(discountUSD)}</td></tr>` : ''}
      <tr class="grand"><td>Total Paid</td><td style="color:#f59e0b;">${toINR(order.total_amount)}</td></tr>
    </table>
    <p class="gst-note">*Prices inclusive of GST @ 18%</p>
  </div>

  <div class="footer">
    Thank you for shopping at <strong>ShopHub</strong>! 🛍️<br>
    For returns & support: support@shophub.in | ↩ 7 Days Easy Return on all orders
  </div>

  <script>window.onload = () => window.print()</script>
</body>
</html>`

  const win = window.open('', '_blank', 'width=900,height=700')
  win.document.write(html)
  win.document.close()
}
