/* Customer catalogue. Prices are INR per sq.ft. based on supplied business price list.
   v2: adds alt text, specs, hero blurb, SEO keywords, and a price-quote flag helper. */
(function () {
  "use strict";

  const IMG = {
    velcro: "assets/images/Velcro Regular.jpg",
    frame: "assets/images/IMG_20260130_215616.jpg",
    pleated: "assets/images/category-pleated.jpg",
    mesh: "assets/images/2b839955ce63314b7db386d8686e6cc3.jpg",
    sliding: "assets/images/single-sliding.jpg",
    openable: "assets/images/f3fefe3b91c352a112b506e6a95b8dd5.jpg",
    placeholder: "assets/images/product-placeholder.svg"
  };

  const D = (o) => Object.freeze(o);

  window.RM_PRODUCT_DETAILS = {
    velcro: D({
      id: "velcro",
      title: "Velcro Mosquito Net System",
      shortTitle: "Velcro Net",
      category: "Removable window & door mosquito net",
      blurb: "Removable hook-and-loop system — easy to take down for cleaning.",
      description: "A practical removable mosquito-net system for suitable windows and doors. Hook-and-loop fastening makes the net convenient to remove for cleaning and maintenance.",
      features: [
        "Removable hook-and-loop fixing system",
        "Suitable for selected window and door openings",
        "Economic and premium mesh options",
        "Made to measured opening dimensions"
      ],
      specs: { frame: "Hook-and-loop tape", mesh: "Economic / Saint-Gobain", mounting: "Removable", warranty: "As per mesh type" },
      images: [IMG.velcro, IMG.frame, IMG.pleated, IMG.mesh],
      imageAlts: [
        "Velcro mosquito net on a window frame",
        "Close view of Velcro mosquito net edge",
        "Pleated style mosquito net alternative",
        "Mesh sample comparison"
      ],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown"],
      meshes: [
        { id: "economic", name: "Economic mesh", rate: 60 },
        { id: "saint-gobain", name: "Premium Saint-Gobain mesh", rate: 70 }
      ],
      variants: [{ id: "standard", name: "Velcro System", rateKey: "mesh" }],
      delivery: "Approximately 2 days after confirmation; subject to material availability and quantity.",
      seoKeywords: ["velcro mosquito net", "removable mosquito net Mysore"]
    }),

    aluminium: D({
      id: "aluminium",
      title: "Aluminium Frame Mosquito Net System",
      shortTitle: "Aluminium Frame",
      category: "Made-to-measure framed window screen",
      blurb: "Durable aluminium frame with regular or woodgrain finishes.",
      description: "A durable aluminium frame mosquito-net system manufactured to suit the opening. Select the frame finish and mesh type to calculate the applicable rate.",
      features: [
        "Aluminium frame construction",
        "Regular and woodgrain finishes",
        "Black-coated or bright stainless-steel mesh",
        "Made to site measurements"
      ],
      specs: { frame: "Aluminium", finishes: "Regular / Woodgrain", mesh: "SS black / SS bright", mounting: "Fixed frame" },
      images: [IMG.frame, IMG.velcro, IMG.mesh, IMG.openable],
      imageAlts: [
        "Aluminium frame mosquito net installed on window",
        "Velcro net detail",
        "Mesh sample",
        "Openable frame mosquito net"
      ],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown", "Honey Gold", "Woodgrain"],
      meshes: [
        { id: "black", name: "Black-coated SS mesh" },
        { id: "bright", name: "Bright SS mesh" }
      ],
      variants: [
        { id: "regular", name: "Regular colour frame", rates: { black: 200, bright: 220 } },
        { id: "woodgrain", name: "Teakwood / Woodgrain frame", rates: { black: 300, bright: 320 } }
      ],
      delivery: "Approximately 3 days; depends on quantity and production schedule.",
      seoKeywords: ["aluminium mosquito net", "woodgrain mosquito net"]
    }),

    pleated: D({
      id: "pleated",
      title: "Pleated Mosquito Nets",
      shortTitle: "Pleated",
      category: "Folding pleated screen system",
      blurb: "Folding pleated mesh — slides away neatly when not in use.",
      description: "A folding pleated screen for openings where a retractable screen is preferred. Choose single-sliding, double-sliding or economic woodgrain options.",
      features: [
        "Pleated folding mesh",
        "Space-conscious sliding operation",
        "Made to opening measurements",
        "Configuration confirmed after measurement"
      ],
      specs: { frame: "Pleated track", operation: "Single / Double slide", mesh: "Pleated mesh", mounting: "Track-mounted" },
      images: [IMG.pleated, IMG.frame, IMG.sliding, IMG.mesh],
      imageAlts: [
        "Pleated mosquito net folded open",
        "Aluminium frame reference",
        "Single sliding mosquito net",
        "Mesh sample"
      ],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown", "Woodgrain"],
      meshes: [{ id: "pleated", name: "Pleated mesh" }],
      variants: [
        { id: "single", name: "Pleated Single Sliding", rate: 470 },
        { id: "double", name: "Pleated Double Sliding", rate: 590 },
        { id: "woodgrain-economic", name: "Woodgrain Pleated Economic", rate: 380 }
      ],
      delivery: "Approximately 3 days after factory booking; subject to dispatch and quantity.",
      seoKeywords: ["pleated mosquito net", "folding mosquito net Mysore"]
    }),

    "single-door": D({
      id: "single-door",
      title: "Single Mesh Door",
      shortTitle: "Single Mesh Door",
      category: "Single-leaf mosquito mesh door",
      blurb: "Single-leaf mesh door for standard door openings.",
      description: "A single-leaf mesh door for suitable door openings. Final configuration and measurements are verified before production.",
      features: [
        "Single-leaf door configuration",
        "Made to door measurements",
        "Mesh and finish confirmed for the opening",
        "Installation details confirmed before acceptance"
      ],
      specs: { leaves: "1", mounting: "Hinged", mesh: "Standard" },
      images: [IMG.sliding, IMG.frame, IMG.velcro, IMG.openable],
      imageAlts: ["Single mesh door", "Frame detail", "Velcro net reference", "Openable net reference"],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown"],
      meshes: [{ id: "standard", name: "Standard mesh door" }],
      variants: [{ id: "single-door", name: "Single Mesh Door", rate: 360 }],
      delivery: "Schedule confirmed after measurement verification.",
      seoKeywords: ["single mesh door", "mosquito door Mysore"]
    }),

    "double-door": D({
      id: "double-door",
      title: "Double Mesh Door",
      shortTitle: "Double Mesh Door",
      category: "Double-leaf mosquito mesh door",
      blurb: "Double-leaf mesh door for wider door openings.",
      description: "A double-leaf mesh door for wider openings. Final dimensions and installation requirements are confirmed before production.",
      features: [
        "Double-leaf configuration",
        "Suitable for wider openings",
        "Made to verified measurements",
        "Frame finish confirmed at booking"
      ],
      specs: { leaves: "2", mounting: "Hinged", mesh: "Standard" },
      images: [IMG.placeholder, IMG.frame, IMG.sliding, IMG.openable],
      imageAlts: ["Double mesh door placeholder", "Frame detail", "Sliding net", "Openable net"],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown"],
      meshes: [{ id: "standard", name: "Standard mesh door" }],
      variants: [{ id: "double-door", name: "Double Mesh Door", rate: 380 }],
      delivery: "Schedule confirmed after measurement verification.",
      seoKeywords: ["double mesh door", "double mosquito door"]
    }),

    foldable: D({
      id: "foldable",
      title: "Foldable Mesh Door",
      shortTitle: "Foldable",
      category: "Foldable mosquito mesh door",
      blurb: "Folding mesh door — folds compactly during passage.",
      description: "A foldable mesh-door option for compatible openings, designed to provide convenient passage while keeping the screen in place.",
      features: [
        "Foldable screen arrangement",
        "Compact opening arrangement",
        "Made to verified measurements",
        "Configuration confirmed before production"
      ],
      specs: { operation: "Foldable", mounting: "Track or hinged", mesh: "Standard" },
      images: [IMG.placeholder, IMG.pleated, IMG.frame, IMG.sliding],
      imageAlts: ["Foldable mesh door placeholder", "Pleated reference", "Frame detail", "Sliding reference"],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown"],
      meshes: [{ id: "standard", name: "Standard mesh door" }],
      variants: [{ id: "foldable", name: "Foldable Mesh Door", rate: 400 }],
      delivery: "Schedule confirmed after measurement verification.",
      seoKeywords: ["foldable mesh door", "folding mosquito door"]
    }),

    sliding: D({
      id: "sliding",
      title: "Sliding Mosquito Nets",
      shortTitle: "Sliding",
      category: "Sliding window & door screens",
      blurb: "Sliding screen format for compatible track configurations.",
      description: "A sliding mosquito-net screen for compatible track configurations. A confirmed quotation is required for this configuration.",
      features: [
        "Sliding screen format",
        "Track compatibility must be checked",
        "Stainless-steel or fibre mesh options",
        "Made to opening measurements"
      ],
      specs: { operation: "Sliding", mounting: "Track-mounted", mesh: "SS or fibre", quote: true },
      images: [IMG.mesh, IMG.frame, IMG.velcro, IMG.pleated],
      imageAlts: ["Sliding mosquito net", "Frame detail", "Velcro net", "Pleated net"],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown"],
      meshes: [{ id: "quote", name: "Mesh selection to be confirmed" }],
      variants: [{ id: "quote", name: "Price after measurement", rate: null }],
      delivery: "Schedule confirmed after quotation.",
      seoKeywords: ["sliding mosquito net", "sliding window mosquito net"]
    }),

    openable: D({
      id: "openable",
      title: "Openable Mosquito Nets",
      shortTitle: "Openable",
      category: "Hinged framed mosquito screen",
      blurb: "Hinged framed screen for easy access through the panel.",
      description: "An openable framed screen for convenient access through the screen panel. Hinge positions, opening direction and dimensions are confirmed during measurement.",
      features: [
        "Hinged openable format",
        "Convenient access through screen frame",
        "Mesh and finish options",
        "Made to verified dimensions"
      ],
      specs: { operation: "Hinged openable", mounting: "Frame-mounted", mesh: "Standard", quote: true },
      images: [IMG.openable, IMG.frame, IMG.velcro, IMG.mesh],
      imageAlts: ["Openable mosquito net frame", "Frame detail", "Velcro net", "Mesh sample"],
      videos: ["", ""],
      colours: ["White", "Ivory", "Black", "Brown"],
      meshes: [{ id: "quote", name: "Mesh selection to be confirmed" }],
      variants: [{ id: "quote", name: "Price after measurement", rate: null }],
      delivery: "Schedule confirmed after quotation.",
      seoKeywords: ["openable mosquito net", "hinged mosquito net"]
    })
  };

  // Convenience: a products list mirroring the original RM_PRODUCTS shape
  window.RM_PRODUCTS = Object.values(window.RM_PRODUCT_DETAILS).map((p) => ({
    id: p.id,
    name: p.title,
    category: p.category,
    description: p.blurb,
    image: p.images[0]
  }));
})();
