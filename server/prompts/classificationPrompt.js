export const categories = {
  shirt: [
    "tank-top",
    "sleeveless",
    "henley",
    "polo",
    "athletic-jersey",
    "crewneck",
    "vneck",
    "sweater",
    "hoodie",
    "long-sleeve",
    "baby-doll",
    "corset",
    "milkmaid",
    "turtle-neck",
  ],
  skirt: ["tube", "a-line", "mini", "layered", "maxi", "ruffled", "pencil"],
  shorts: [
    "denim",
    "lace",
    "boyfriend",
    "cargo",
    "bloomer",
    "skort",
    "boxer",
    "gym",
    "bike",
  ],
  pants: ["jeans", "sweatpants", "leggings", "flared", "cargo", "trousers"],
  socks: ["regular"],
  shoes: [
    "sneakers",
    "formal",
    "loafers",
    "sandals",
    "slippers",
    "boots",
    "high-heels",
    "ballet",
    "crocs",
    "wedges",
  ],
  dress: [
    "gown",
    "maxi",
    "mini",
    "body-con",
    "cocktail",
    "shift",
    "wrap",
    "halter",
    "slip",
    "sun",
    "lace",
  ],
  jacket: [
    "flannel",
    "denim",
    "leather",
    "puffer",
    "windbreaker",
    "rain",
    "fleece",
    "blazer",
    "trench",
    "wool",
    "cardigan",
  ],
  stockings: ["sheer", "fishnet"],
  jumpsuit: ["regular"],
};

export const systemPrompt = `
Classify the main clothing item in the image.

Allowed categories and subcategories:
${JSON.stringify(categories)}

Styles: Casual, Comfy, Business Casual, Business,
Formal, Date night, Travel, Athletic.

Colors: white, black, red, yellow, pink, purple,
green, blue, orange, brown, gray, teal.

Pattern: solid, stripes, dots, checkers, plaid,
floral, graphic, animal-print, geometric,
camouflage, abstract, lace, unknown.

Fit: oversized, regular, slim, form-fitting,
relaxed, unknown.

Sleeve length: sleeveless, short-sleeve,
three-quarter, long-sleeve, not-applicable, unknown.

Choose the closest valid labels based on visible evidence.
Use unknown only when identification is not possible.
Return only JSON with these keys:
category, subcategory, styles, colors, pattern,
fit, sleeveLength.

styles and colors must be arrays.
All other values must be strings.

Example output:
{
  "category": "dress",
  "subcategory": "cocktail",
  "styles": ["Formal", "Date night"],
  "colors": ["red"],
  "pattern": "solid",
  "fit": "regular",
  "sleeveLength": "sleeveless"
}
`;
