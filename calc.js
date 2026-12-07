(function (root) {
  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function tierPrice(product, qty) {
    const tiers = product.tiers.slice().sort((a, b) => a.from - b.from);
    let price = tiers[0].unitPrice;
    for (const t of tiers) {
      if (qty >= t.from) price = t.unitPrice;
    }
    return price;
  }

  function baseLine(product, state) {
    const qty = state.quantity;
    if (product.pricing === "area") {
      const area = round2(state.width * state.height);
      return {
        label: `${product.name}: ${state.width} × ${state.height} m (${area} m²) × ${qty} @ ${product.pricePerSqm}/m²`,
        amount: area * product.pricePerSqm * qty
      };
    }
    const unit = tierPrice(product, qty);
    return {
      label: `${product.name}: ${qty} ${product.unit} @ ${unit.toFixed(3)} each`,
      amount: unit * qty
    };
  }

  function selectedEffects(product, state) {
    const effects = [];
    for (const opt of product.options || []) {
      if (opt.type === "select") {
        const idx = state.options[opt.id] ?? opt.defaultIndex ?? 0;
        const choice = opt.choices[idx];
        if (choice) effects.push({ label: `${opt.label}: ${choice.label}`, ...choice });
      } else if (opt.type === "checkbox" && state.options[opt.id]) {
        effects.push({ label: opt.label, ...opt });
      }
    }
    return effects;
  }

  function computeQuote(config, product, state) {
    const biz = config.business;
    const qty = state.quantity;
    const lines = [];
    const base = baseLine(product, state);
    let printCost = base.amount;
    const effects = selectedEffects(product, state);

    for (const e of effects) {
      if (e.multiplier && e.multiplier !== 1) {
        const before = printCost;
        printCost = printCost * e.multiplier;
        e.lineAmount = printCost - before;
      }
    }
    lines.push({ label: base.label, amount: round2(base.amount) });
    for (const e of effects) {
      if (e.lineAmount) lines.push({ label: e.label, amount: round2(e.lineAmount) });
    }
    for (const e of effects) {
      if (e.addPerUnit) lines.push({ label: `${e.label} (${qty} × ${e.addPerUnit})`, amount: round2(e.addPerUnit * qty) });
      if (e.add) lines.push({ label: e.label, amount: round2(e.add) });
    }
    if (biz.setupFee) lines.push({ label: "Setup and file check", amount: round2(biz.setupFee) });

    let subtotal = round2(lines.reduce((s, l) => s + l.amount, 0));
    if (biz.minimumOrder && subtotal < biz.minimumOrder) {
      const topUp = round2(biz.minimumOrder - subtotal);
      lines.push({ label: `Minimum order top-up (minimum ${biz.minimumOrder})`, amount: topUp });
      subtotal = round2(subtotal + topUp);
    }
    const vat = round2(subtotal * (biz.vatRate || 0));
    const total = round2(subtotal + vat);
    const unitPrice = round2(total / qty);

    return { lines, subtotal, vat, total, unitPrice, effects: effects.map(e => e.label) };
  }

  function validate(product, state) {
    const errors = [];
    if (!Number.isInteger(state.quantity) || state.quantity < 1) errors.push("Quantity must be a whole number of at least 1.");
    if (product.pricing === "area") {
      if (!(state.width >= product.minWidth && state.width <= product.maxWidth)) errors.push(`Width must be between ${product.minWidth} and ${product.maxWidth} m.`);
      if (!(state.height >= product.minHeight && state.height <= product.maxHeight)) errors.push(`Height must be between ${product.minHeight} and ${product.maxHeight} m.`);
    }
    return errors;
  }

  const api = { computeQuote, validate, tierPrice, round2 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QuoteCalc = api;
})(typeof window !== "undefined" ? window : globalThis);
