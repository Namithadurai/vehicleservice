import { fmtDate, fmtCurrency } from '../utils/helpers';

export function buildInvoiceHTML(inv) {
  const spTotal = (inv.spareParts   || []).reduce((s, p) => s + p.amount,  0);
  const otTotal = (inv.otherCharges || []).reduce((s, o) => s + o.amount,  0);

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <title>${inv.invoiceNumber}</title>
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: Arial, Helvetica, sans-serif; color: #111; background: #fff; padding: 28px; font-size: 13px; line-height: 1.5; }
      h1 { font-size: 22px; font-weight: 900; color: #1e40af; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 18px; margin-bottom: 20px; border-bottom: 3px solid #1e40af; }
      .inv-label { font-size: 30px; font-weight: 900; color: #1e40af; letter-spacing: 2px; }
      .inv-num   { font-size: 15px; font-weight: 800; margin-top: 6px; }
      .inv-date  { font-size: 12px; color: #6b7280; margin-top: 3px; }
      .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 20px; }
      .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; }
      .box-lbl { font-size: 10px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
      .box h3 { font-size: 15px; font-weight: 700; }
      .sec-title { font-size: 11px; font-weight: 700; color: #374151; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; padding-bottom: 5px; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 18px; }
      thead tr { color: #fff; }
      thead.blue th { background: #1e40af; }
      thead.gray th { background: #374151; }
      th { padding: 9px 12px; text-align: left; }
      td { padding: 9px 12px; border-bottom: 1px solid #e2e8f0; }
      tr:nth-child(even) td { background: #f8fafc; }
      .tr-total td { background: #eff6ff; font-weight: 700; }
      .totals-table { width: 290px; margin-left: auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 20px; }
      .totals-table td { border-bottom: 1px solid #e2e8f0; }
      .grand-row td { background: #1e40af; color: #fff; font-weight: 900; font-size: 15px; border: none; }
      .payment-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 14px; }
      .notes-box   { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 14px; }
      .footer { text-align: center; border-top: 1px solid #e2e8f0; padding-top: 14px; font-size: 12px; color: #9ca3af; margin-top: 20px; }
      @media print { body { padding: 0; } }
    </style>
  </head>
  <body>

  <div class="header">
    <div>
      <h1>${inv.companyName}</h1>
      <div style="font-size:13px;color:#374151;margin-top:5px;white-space:pre-line">${inv.companyAddress}</div>
      <div style="font-size:13px;color:#374151;margin-top:2px">📞 ${inv.companyPhone}${inv.companyEmail ? ' | ✉️ ' + inv.companyEmail : ''}</div>
      ${inv.companyGSTIN ? `<div style="font-size:12px;color:#6b7280;margin-top:2px">GSTIN: ${inv.companyGSTIN}</div>` : ''}
    </div>
    <div style="text-align:right">
      <div class="inv-label">INVOICE</div>
      <div class="inv-num">${inv.invoiceNumber}</div>
      <div class="inv-date">Date: ${fmtDate(inv.invoiceDate)}</div>
    </div>
  </div>

  <div class="grid2">
    <div class="box">
      <div class="box-lbl">Bill To</div>
      <h3>${inv.customerName}</h3>
      <div style="color:#374151;margin-top:4px;line-height:1.6">${inv.customerAddress}</div>
      <div style="color:#374151">📞 ${inv.customerPhone}</div>
    </div>
    <div class="box">
      <div class="box-lbl">Vehicle Details</div>
      <table style="margin-bottom:0">
        <tr><td style="color:#6b7280;width:42%;border:none;padding:2px 0">Type</td><td style="font-weight:600;border:none;padding:2px 0">${inv.vehicleType}</td></tr>
        <tr><td style="color:#6b7280;border:none;padding:2px 0">Brand / Model</td><td style="font-weight:600;border:none;padding:2px 0">${inv.vehicleBrand} ${inv.vehicleModel}</td></tr>
        <tr><td style="color:#6b7280;border:none;padding:2px 0">Reg. No.</td><td style="font-weight:800;color:#1e40af;font-size:14px;border:none;padding:2px 0">${inv.vehicleNumber}</td></tr>
        ${inv.vehicleYear ? `<tr><td style="color:#6b7280;border:none;padding:2px 0">Year</td><td style="border:none;padding:2px 0">${inv.vehicleYear}</td></tr>` : ''}
        ${inv.kmReading   ? `<tr><td style="color:#6b7280;border:none;padding:2px 0">KM</td><td style="border:none;padding:2px 0">${inv.kmReading} km</td></tr>` : ''}
        <tr><td style="color:#6b7280;border:none;padding:2px 0">Service</td><td style="font-weight:600;border:none;padding:2px 0">${inv.serviceType}</td></tr>
      </table>
    </div>
  </div>

  ${inv.spareParts && inv.spareParts.length ? `
  <div class="sec-title" style="border-bottom:2px solid #1e40af">Spare Parts</div>
  <table>
    <thead class="blue"><tr>
      <th>Part Name</th><th>Part No.</th><th style="text-align:center">Qty</th>
      <th style="text-align:right">Unit Price</th><th style="text-align:right">Amount</th>
    </tr></thead>
    <tbody>
      ${inv.spareParts.map(p => `<tr>
        <td style="font-weight:500">${p.partName}</td>
        <td style="color:#6b7280">${p.partNumber || '—'}</td>
        <td style="text-align:center">${p.qty}</td>
        <td style="text-align:right">${fmtCurrency(p.unitPrice)}</td>
        <td style="text-align:right;font-weight:600">${fmtCurrency(p.amount)}</td>
      </tr>`).join('')}
      <tr class="tr-total"><td colspan="4" style="text-align:right">Spare Parts Total</td><td style="text-align:right">${fmtCurrency(spTotal)}</td></tr>
    </tbody>
  </table>` : ''}

  <div class="sec-title" style="border-bottom:2px solid #374151">Labour &amp; Other Charges</div>
  <table>
    <thead class="gray"><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>
      <tr><td>${inv.labourDesc || 'Labour Charges'}</td><td style="text-align:right;font-weight:600">${fmtCurrency(inv.labourAmount)}</td></tr>
      ${(inv.otherCharges || []).map(o => `<tr><td>${o.description}</td><td style="text-align:right;font-weight:600">${fmtCurrency(o.amount)}</td></tr>`).join('')}
    </tbody>
  </table>

  <table class="totals-table">
    <tr><td>Spare Parts</td><td style="text-align:right;font-weight:600">${fmtCurrency(spTotal)}</td></tr>
    <tr><td>Labour</td><td style="text-align:right;font-weight:600">${fmtCurrency(inv.labourAmount)}</td></tr>
    ${otTotal > 0 ? `<tr><td>Other Charges</td><td style="text-align:right;font-weight:600">${fmtCurrency(otTotal)}</td></tr>` : ''}
    <tr><td style="font-weight:700">Sub Total</td><td style="text-align:right;font-weight:700">${fmtCurrency(inv.subTotal)}</td></tr>
    <tr><td>GST (${inv.gstPercent}%)</td><td style="text-align:right;font-weight:600">${fmtCurrency(inv.gstAmount)}</td></tr>
    <tr class="grand-row"><td>GRAND TOTAL</td><td style="text-align:right;font-size:18px">${fmtCurrency(inv.grandTotal)}</td></tr>
  </table>

  <div class="grid2">
    <div class="payment-box">
      <div class="box-lbl" style="color:#166534">Payment</div>
      <div style="font-weight:700;font-size:15px;color:${inv.paymentStatus === 'Paid' ? '#166534' : inv.paymentStatus === 'Partial' ? '#92400e' : '#991b1b'}">${inv.paymentStatus}</div>
      ${inv.amountPaid > 0 ? `<div>Paid: <strong>${fmtCurrency(inv.amountPaid)}</strong></div>` : ''}
      ${inv.paymentMode ? `<div>Mode: <strong>${inv.paymentMode}</strong></div>` : ''}
      ${inv.grandTotal - (inv.amountPaid || 0) > 0 ? `<div style="color:#991b1b;font-weight:700">Balance Due: ${fmtCurrency(inv.grandTotal - (inv.amountPaid || 0))}</div>` : ''}
    </div>
    ${inv.notes ? `<div class="notes-box"><div class="box-lbl" style="color:#92400e">Notes</div><div style="color:#374151;line-height:1.7">${inv.notes}</div></div>` : '<div></div>'}
  </div>

  <div class="footer">Thank you for choosing <strong>${inv.companyName}</strong>. We value your trust!</div>
  </body>
  </html>`;
}

export function openInvoicePrintWindow(inv) {
  const w = window.open('', '_blank');
  w.document.write(buildInvoiceHTML(inv));
  w.document.close();
  setTimeout(() => w.print(), 600);
}
