import { NextRequest, NextResponse } from "next/server";

function escHtml(v: string): string {
  return v.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch] ?? ch);
}

/**
 * Generates a printable GST-ready Paid Escrow invoice document (HTML for Print/Save PDF).
 * Strictly separate from internal non-cash skill credits.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const invoiceNumber = escHtml((sp.get("invoice") ?? `KIN-${new Date().getFullYear()}-PREVIEW`).slice(0, 48));
  const title = escHtml((sp.get("title") ?? "Paid Collaboration Milestone").slice(0, 120));
  const client = escHtml((sp.get("client") ?? "KINORA Client").slice(0, 80));
  const builder = escHtml((sp.get("builder") ?? "KINORA Builder").slice(0, 80));
  const amount = Math.max(0, Number(sp.get("amount") ?? 0));
  const fee = Math.round(amount * 0.05 * 100) / 100;
  const gst = Math.round(fee * 0.18 * 100) / 100;
  const total = Math.round((amount + gst) * 100) / 100;
  const builderNet = Math.round((amount - fee) * 100) / 100;
  const dateStr = new Date().toISOString().slice(0, 10);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>KINORA Invoice ${invoiceNumber}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #111318; max-width: 720px; margin: 36px auto; padding: 24px; }
    .head { display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid #FF6600; padding-bottom: 16px; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: 0.04em; color: #FF6600; }
    .muted { color: #525866; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 13px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e5e7eb; }
    th { background: #f6f6ef; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #525866; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    .total td { font-weight: 700; font-size: 15px; border-top: 2px solid #111318; }
    .note { margin-top: 24px; padding: 12px 14px; border-radius: 10px; background: #f6f6ef; font-size: 11px; color: #374151; }
    .btn { margin-top: 20px; padding: 10px 18px; border-radius: 999px; background: #FF6600; color: #fff; border: 0; font-weight: 600; cursor: pointer; }
    @media print { .btn { display: none; } body { margin: 0; } }
  </style>
</head>
<body>
  <div class="head">
    <div>
      <div class="brand">KINORA</div>
      <div class="muted">Paid Milestone Escrow · Tax Invoice Summary</div>
    </div>
    <div style="text-align:right">
      <div style="font-weight:700">${invoiceNumber}</div>
      <div class="muted">Issued: ${dateStr}</div>
    </div>
  </div>
  <div style="display:flex;justify-content:space-between;margin-top:20px;font-size:13px">
    <div><div class="muted">Billed To</div><strong>${client}</strong></div>
    <div style="text-align:right"><div class="muted">Builder / Payee</div><strong>${builder}</strong></div>
  </div>
  <table>
    <thead><tr><th>Description</th><th class="num">Amount (INR)</th></tr></thead>
    <tbody>
      <tr><td>${title} (Milestone Principal)</td><td class="num">₹${amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
      <tr><td>Platform Escrow Fee (5% deducted from payout)</td><td class="num">₹${fee.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
      <tr><td>GST on Platform Fee (18% SAC 9983)</td><td class="num">₹${gst.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
      <tr class="total"><td>Total Client Payable</td><td class="num">₹${total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
      <tr><td>Estimated Builder Net Payout</td><td class="num" style="color:#059669;font-weight:600">₹${builderNet.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td></tr>
    </tbody>
  </table>
  <div class="note">
    <strong>Sandbox / Non-Credit Notice:</strong> Paid escrow milestones are denominated strictly in INR and are completely separate from KINORA's non-cash skill-exchange credits. Live tax filing requires seller GSTIN verification once Razorpay live mode is enabled.
  </div>
  <button class="btn" onclick="window.print()">Print / Save PDF</button>
</body>
</html>`;

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
