window.QUOTE_CONFIG = {
  business: {
    name: "Northwind Print Co.",
    email: "quotes@northwindprint.example",
    phone: "+1 555 0142",
    logoText: "NP",
    color: "#c2410c",
    currency: "USD",
    locale: "en-US",
    vatRate: 0.2,
    vatLabel: "VAT 20%",
    validityDays: 14,
    minimumOrder: 25,
    setupFee: 15
  },
  products: [
    {
      id: "cards",
      name: "Business cards",
      pricing: "tiered",
      unit: "cards",
      quantities: [100, 250, 500, 1000, 2500],
      tiers: [
        { from: 1, unitPrice: 0.12 },
        { from: 250, unitPrice: 0.09 },
        { from: 500, unitPrice: 0.07 },
        { from: 1000, unitPrice: 0.05 },
        { from: 2500, unitPrice: 0.04 }
      ],
      options: [
        { id: "paper", label: "Paper", type: "select", choices: [
          { label: "Standard 350gsm", add: 0 },
          { label: "Premium 450gsm", addPerUnit: 0.02 },
          { label: "Recycled 350gsm", addPerUnit: 0.01 }
        ]},
        { id: "sides", label: "Print sides", type: "select", choices: [
          { label: "Single-sided", add: 0 },
          { label: "Double-sided", multiplier: 1.35 }
        ]},
        { id: "finish", label: "Matte lamination", type: "checkbox", addPerUnit: 0.015 },
        { id: "corners", label: "Rounded corners", type: "checkbox", add: 12 }
      ]
    },
    {
      id: "flyers",
      name: "Flyers",
      pricing: "tiered",
      unit: "flyers",
      quantities: [250, 500, 1000, 2500, 5000],
      tiers: [
        { from: 1, unitPrice: 0.22 },
        { from: 500, unitPrice: 0.16 },
        { from: 1000, unitPrice: 0.11 },
        { from: 2500, unitPrice: 0.08 },
        { from: 5000, unitPrice: 0.06 }
      ],
      options: [
        { id: "size", label: "Size", type: "select", choices: [
          { label: "A6", multiplier: 0.7 },
          { label: "A5", multiplier: 1 },
          { label: "A4", multiplier: 1.6 }
        ], defaultIndex: 1 },
        { id: "sides", label: "Print sides", type: "select", choices: [
          { label: "Single-sided", add: 0 },
          { label: "Double-sided", multiplier: 1.3 }
        ]},
        { id: "fold", label: "Folding", type: "checkbox", addPerUnit: 0.03 }
      ]
    },
    {
      id: "banners",
      name: "Vinyl banners",
      pricing: "area",
      unit: "banners",
      quantities: [1, 2, 5, 10],
      pricePerSqm: 28,
      minWidth: 0.5, maxWidth: 5, minHeight: 0.3, maxHeight: 3,
      options: [
        { id: "material", label: "Material", type: "select", choices: [
          { label: "Standard vinyl 440gsm", add: 0 },
          { label: "Mesh (outdoor, windy)", multiplier: 1.25 },
          { label: "Blockout (double-sided)", multiplier: 1.5 }
        ]},
        { id: "eyelets", label: "Eyelets every 50 cm", type: "checkbox", addPerUnit: 6 },
        { id: "hem", label: "Reinforced hem", type: "checkbox", addPerUnit: 4 }
      ]
    }
  ]
};
