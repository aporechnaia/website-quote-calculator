(function () {
  const config = window.QUOTE_CONFIG;
  const biz = config.business;
  const $ = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat(biz.locale, { style: "currency", currency: biz.currency }).format(n);

  const state = { productId: config.products[0].id, quantity: config.products[0].quantities[1] || config.products[0].quantities[0], width: 2, height: 1, options: {} };
  let lastQuote = null;

  function product() {
    return config.products.find(p => p.id === state.productId);
  }

  function applyBranding() {
    document.documentElement.style.setProperty("--brand", biz.color);
    $("logo").textContent = biz.logoText;
    $("bizName").textContent = biz.name;
  }

  function renderProducts() {
    $("products").innerHTML = "";
    for (const p of config.products) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "qw-tab";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(p.id === state.productId));
      b.textContent = p.name;
      b.addEventListener("click", () => selectProduct(p.id));
      $("products").appendChild(b);
    }
  }

  function selectProduct(id) {
    state.productId = id;
    state.options = {};
    const p = product();
    state.quantity = p.quantities[Math.min(1, p.quantities.length - 1)];
    $("customQty").value = "";
    renderProducts();
    renderQuantity();
    renderOptions();
    $("sizeRow").hidden = p.pricing !== "area";
    update();
  }

  function renderQuantity() {
    const p = product();
    $("quantity").innerHTML = p.quantities.map(q => `<option value="${q}" ${q === state.quantity ? "selected" : ""}>${q} ${p.unit}</option>`).join("");
  }

  function renderOptions() {
    const p = product();
    const box = $("options");
    box.innerHTML = "";
    for (const opt of p.options || []) {
      if (opt.type === "select") {
        const label = document.createElement("label");
        label.className = "qw-label";
        label.textContent = opt.label;
        label.htmlFor = `opt-${opt.id}`;
        const sel = document.createElement("select");
        sel.className = "qw-input";
        sel.id = `opt-${opt.id}`;
        opt.choices.forEach((c, i) => sel.add(new Option(c.label, i, false, i === (opt.defaultIndex || 0))));
        sel.addEventListener("change", () => { state.options[opt.id] = Number(sel.value); update(); });
        box.append(label, sel);
      } else if (opt.type === "checkbox") {
        const wrap = document.createElement("label");
        wrap.className = "qw-check";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.addEventListener("change", () => { state.options[opt.id] = cb.checked; update(); });
        wrap.append(cb, document.createTextNode(opt.label));
        box.appendChild(wrap);
      }
    }
  }

  function readInputs() {
    const custom = parseInt($("customQty").value, 10);
    state.quantity = Number.isFinite(custom) && custom > 0 ? custom : Number($("quantity").value);
    state.width = parseFloat($("width").value);
    state.height = parseFloat($("height").value);
  }

  function update() {
    readInputs();
    const p = product();
    const errors = QuoteCalc.validate(p, state);
    $("errors").textContent = errors.join(" ");
    $("pdfBtn").disabled = errors.length > 0;
    if (errors.length) {
      lastQuote = null;
      $("total").textContent = "—";
      $("unit").textContent = "";
      $("lines").innerHTML = "";
      notifyHeight();
      return;
    }
    const q = QuoteCalc.computeQuote(config, p, state);
    lastQuote = { product: p, state: JSON.parse(JSON.stringify(state)), quote: q };
    $("total").textContent = money(q.total);
    $("unit").textContent = `${money(q.unitPrice)} per ${p.unit.replace(/s$/, "")}, tax included`;
    const rows = q.lines.map(l => `<tr><td>${escapeHtml(l.label)}</td><td>${money(l.amount)}</td></tr>`);
    rows.push(`<tr><td>Subtotal</td><td>${money(q.subtotal)}</td></tr>`);
    rows.push(`<tr><td>${escapeHtml(biz.vatLabel)}</td><td>${money(q.vat)}</td></tr>`);
    rows.push(`<tr class="sum"><td>Total</td><td>${money(q.total)}</td></tr>`);
    $("lines").innerHTML = rows.join("");
    $("note").textContent = `Valid for ${biz.validityDays} days. Prices include setup and file check.`;
    notifyHeight();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function quoteNumber() {
    const d = new Date();
    const pad = n => String(n).padStart(2, "0");
    return `Q-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  }

  function pdfText(s) {
    return String(s).replace(/m²/g, "sq m");
  }

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  }

  function downloadPdf() {
    if (!lastQuote) return;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const { product: p, quote: q } = lastQuote;
    const brand = hexToRgb(biz.color);
    const today = new Date();
    const until = new Date(today.getTime() + biz.validityDays * 86400000);
    const fmtDate = d => d.toLocaleDateString(biz.locale, { year: "numeric", month: "short", day: "numeric" });
    const number = quoteNumber();
    const customer = $("customer").value.trim();

    doc.setFillColor(...brand);
    doc.rect(0, 0, 210, 28, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(biz.name, 15, 17);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`${biz.email}  ·  ${biz.phone}`, 195, 17, { align: "right" });

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Quotation", 15, 42);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const meta = [`Quote no.: ${number}`, `Date: ${fmtDate(today)}`, `Valid until: ${fmtDate(until)}`];
    if (customer) meta.unshift(`Prepared for: ${customer}`);
    meta.forEach((m, i) => doc.text(m, 15, 50 + i * 6));

    let y = 50 + meta.length * 6 + 8;
    doc.setFont("helvetica", "bold");
    doc.text("Item", 15, y);
    doc.text("Amount", 195, y, { align: "right" });
    doc.setDrawColor(226, 232, 240);
    doc.line(15, y + 2, 195, y + 2);
    doc.setFont("helvetica", "normal");
    y += 9;
    for (const l of q.lines) {
      const wrapped = doc.splitTextToSize(pdfText(l.label), 140);
      doc.text(wrapped, 15, y);
      doc.text(money(l.amount), 195, y, { align: "right" });
      y += wrapped.length * 5 + 3;
    }
    doc.line(15, y - 2, 195, y - 2);
    y += 4;
    const sums = [["Subtotal", q.subtotal], [biz.vatLabel, q.vat]];
    for (const [k, v] of sums) {
      doc.text(k, 140, y);
      doc.text(money(v), 195, y, { align: "right" });
      y += 6;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(...brand);
    doc.text("Total", 140, y + 2);
    doc.text(money(q.total), 195, y + 2, { align: "right" });

    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`This quote was generated online and is valid for ${biz.validityDays} days. Final price is confirmed after the print files are checked.`, 15, 280, { maxWidth: 180 });
    doc.save(`${number}-${p.id}.pdf`);
  }

  function notifyHeight() {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "quote-widget-height", height: document.documentElement.scrollHeight }, "*");
    }
  }

  function init() {
    applyBranding();
    renderProducts();
    renderQuantity();
    renderOptions();
    $("sizeRow").hidden = product().pricing !== "area";
    $("form").addEventListener("input", update);
    $("form").addEventListener("change", update);
    $("quantity").addEventListener("change", () => { $("customQty").value = ""; update(); });
    $("pdfBtn").addEventListener("click", downloadPdf);
    window.addEventListener("resize", notifyHeight);
    update();
  }

  init();
})();
