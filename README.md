![Instant Quote Calculator](screenshots/banner.png)

<p align="center">
  <a href="https://aporechnaia.github.io/website-quote-calculator/"><img src="https://img.shields.io/badge/Live_demo-open-c2410c" alt="Live demo"></a>
  <img src="https://img.shields.io/badge/JavaScript-vanilla-f7df1e?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/PDF-jsPDF-fb923c" alt="jsPDF">
  <img src="https://img.shields.io/badge/Build_step-none-555" alt="No build step">
  <img src="https://img.shields.io/badge/Data-fictional-a3a3a3" alt="Fictional data">
</p>

<p align="center">
  <a href="#problem">Problem</a> ·
  <a href="#what-it-does">What it does</a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#add-it-to-your-website">Add it to your website</a> ·
  <a href="#change-prices">Change prices</a>
</p>

An instant price calculator that sits on a business website. A visitor picks a product, quantity and options, sees an itemized price with tax right away, and downloads a branded PDF quote.

**[Open the live demo →](https://aporechnaia.github.io/website-quote-calculator/)**

> **Demo with a fictional print shop.** Northwind Print Co., its prices and contacts are invented. The same engine works for any business that prices by quantity, size or options: printing, signage, cleaning, catering, events, manufacturing.

## Problem

Many small businesses answer "how much?" by hand. The visitor fills a form, waits a day for an email, and often buys from whoever answered first. The pricing rules already exist, usually in a spreadsheet or in the owner's head. They just are not on the website.

## What it does

- **Volume discounts.** Price per item drops at quantity tiers (100, 250, 500, 1000…).
- **Price by size.** Banners and signs are priced per square meter, with size limits checked as you type.
- **Options and add-ons.** Paper, material, double-sided, lamination, eyelets. Each one is a multiplier, a per-item extra or a flat fee.
- **Setup fee, minimum order and tax** applied in a fixed, predictable order.
- **Itemized breakdown**, so the customer sees exactly what they pay for.
- **PDF quote** with the business colors, quote number, customer name and "valid until" date.
- **Works on any site** through one iframe: WordPress, Wix, Shopify, Squarespace, Webflow or plain HTML. Resizes itself to fit.
- **One config file.** All products and prices live in `config.js`. No server, no database, no build step.

## Screenshots

<p align="center">
  <img src="screenshots/cards.png" width="49%" alt="Volume pricing and add-ons">
  <img src="screenshots/banners.png" width="49%" alt="Price per square meter">
</p>
<p align="center"><sub>Volume pricing and add-ons · Price per square meter</sub></p>

<p align="center">
  <img src="screenshots/website.png" width="56%" alt="On a website">
  <img src="screenshots/pdf-quote.png" width="25%" alt="PDF quote">
  <img src="screenshots/mobile.png" width="15%" alt="Phone">
</p>
<p align="center"><sub>On a website · PDF quote · Phone</sub></p>

[Sample PDF quote](screenshots/sample-quote.pdf)

## Add it to your website

1. Host this folder anywhere static files can live (GitHub Pages, Netlify, your own hosting).
2. Paste this into your page where the calculator should appear:

```html
<iframe id="quote-widget" src="https://YOUR-HOST/widget.html"
        title="Instant quote" style="width:100%;border:0;min-height:560px"></iframe>
<script>
window.addEventListener("message", e => {
  if (e.data && e.data.type === "quote-widget-height")
    document.getElementById("quote-widget").style.height = e.data.height + "px";
});
</script>
```

## Change prices

Everything is in `config.js`:

```js
business: { name: "Northwind Print Co.", color: "#c2410c", currency: "USD", vatRate: 0.2, setupFee: 15, minimumOrder: 25 },
products: [
  { id: "cards", name: "Business cards", pricing: "tiered",
    tiers: [{ from: 1, unitPrice: 0.12 }, { from: 250, unitPrice: 0.09 }, { from: 1000, unitPrice: 0.05 }],
    options: [{ id: "sides", type: "select", choices: [{ label: "Single-sided" }, { label: "Double-sided", multiplier: 1.35 }] }] },
  { id: "banners", name: "Vinyl banners", pricing: "area", pricePerSqm: 28 }
]
```

| Option field | Effect |
|---|---|
| `multiplier` | Multiplies the base price (1.35 = +35%) |
| `addPerUnit` | Adds a fixed amount per item |
| `add` | Adds a flat amount once per order |

Order of calculation: base price → multipliers → per-item extras → flat extras → setup fee → minimum order → tax.

## Files

| File | Purpose |
|---|---|
| `config.js` | Business details, products, prices, options |
| `calc.js` | Pricing engine, no dependencies, works in the browser and in Node |
| `widget.html`, `widget.js`, `widget.css` | The calculator itself |
| `index.html` | Demo page showing the calculator on a website |
| `tests/calc.test.js` | Pricing tests: `node tests/calc.test.js` |
| `lib/` | jsPDF 2.5.1 (MIT) for PDF quotes |

## Tech

Vanilla JavaScript, HTML, CSS, jsPDF. No frameworks, no server, no tracking.

---

Need a price calculator for your own website? [Message me on Upwork](https://www.upwork.com/freelancers/~01f81bf3fb21b07a2b).
