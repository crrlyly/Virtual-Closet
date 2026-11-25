import sharp from "sharp"; //resizes my image
import { uploadImage } from "../services/imageService.js";
import db from "../config/db.js";

const categories = {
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

const systemPrompt = `
Classify the main clothing item in the image.

Allowed categories and subcategories:
${JSON.stringify(categories)}

Styles: Casual, Comfy, Business Casual, Business,
Formal, Date night, Travel, Athletic.

Colors: white, black, red, yellow, pink, purple,
green, blue, orange, brown, gray, teal.

Patterns: solid, stripes, dots, checkers, plaid,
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

export async function getClothingInfo(req, res) {
  try {
    // console.log("Content-Type:", req.headers["content-type"]);
    // console.log("Body received:", !!req.body);

    const uid = req.session?.userId;

    if(!uid){
      return res.status(401).json({
        error: "Unauthorized"
      })
    }

    const { image } = req.body ?? {};

    if (typeof image !== "string" || !image) {
      return res.status(400).json({
        error: "An image is required.",
      });
    }

    const base64Image = image.replace(
      /^data:image\/(?:png|jpeg|webp);base64,/,
      "",
    );

    const imageBuffer = Buffer.from(base64Image, "base64");

    const resizedBuffer = await sharp(imageBuffer)
      .resize({
        width: 768,
        height: 768,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 80 })
      .toBuffer();

    const optimizedImage = resizedBuffer.toString("base64");

    console.time("Ollama request");

    const ollamaResponse = await fetch(`${process.env.OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(120_000),
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL,
        stream: false,
        think: false,
        format: {
          type: "object",
          properties: {
            category: { type: "string" },
            subcategory: { type: "string" },
            styles: {
              type: "array",
              items: { type: "string" },
            },
            colors: {
              type: "array",
              items: { type: "string" },
            },
            pattern: { type: "string" },
            fit: { type: "string" },
            sleeveLength: { type: "string" },
          },
          required: [
            "category",
            "subcategory",
            "styles",
            "colors",
            "pattern",
            "fit",
            "sleeveLength",
          ],
          additionalProperties: false,
        },
        keep_alive: "30m",
        options: {
          temperature: 0,
          num_predict: 150,
        },
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content:
              "Analyze this clothing item and return its classification based off the system rules.",
            images: [optimizedImage],
          },
        ],
      }),
    });

    if (!ollamaResponse.ok) {
      const errorText = await ollamaResponse.text();

      console.error("Ollama URL:", `${process.env.OLLAMA_URL}/api/chat`);
      console.error("Ollama Model:", process.env.OLLAMA_MODEL);
      console.error("Ollama Error:", errorText);

      throw new Error(`Ollama returned ${ollamaResponse.status}: ${errorText}`);
    }

    const data = await ollamaResponse.json();

    console.timeEnd("Ollama request");

    console.log({
      totalDuration: data.total_duration / 1e9,
      loadDuration: data.load_duration / 1e9,
      promptEvalDuration: data.prompt_eval_duration / 1e9,
      evalDuration: data.eval_duration / 1e9,
      promptTokens: data.prompt_eval_count,
      outputTokens: data.eval_count,
    });


    console.log("AI CONTENT:", JSON.stringify(data.message?.content));
    console.log("AI THINKING:", data.message?.thinking);
    console.log("DONE REASON:", data.done_reason);
    console.log("OUTPUT TOKENS:", data.eval_count);

    const content = data.message?.content;

    if (typeof content !== "string" || !content.trim()) {
      return res.status(502).json({
        error: "Ollama returned an empty response.",
        doneReason: data.done_reason,
      });
    }

    let clothingInfo;

    try {
      clothingInfo = JSON.parse(content);
    } catch (error) {
      console.error("Invalid JSON:", content);

      return res.status(502).json({
        error: "Ollama returned invalid or incomplete JSON.",
        doneReason: data.done_reason,
      });
    }

    const { category, subcategory } = clothingInfo;

    if (
      (!Object.hasOwn(categories, category) ||
        !categories[category].includes(subcategory))
    ) {
      return res.status(422).json({
        error: "AI returned an invalid clothing classification.",
        result: clothingInfo,
      });
    }

    console.log("Content:", data.message.content);
    console.log("Content length:", data.message.content.length);
    console.log("Thinking length:", data.message.thinking?.length ?? 0);
    console.log("Done reason:", data.done_reason);
    console.log("Output tokens:", data.eval_count);
    console.log("Actual model:", data.model);

    const { imageUrl, imagePublicId } = await uploadImage(
      `data:image/jpeg;base64,${optimizedImage}`,
    );

    //add into database
    const [result] = await db.execute(
      `
      INSERT INTO clothing (
        category,
        subcategory,
        styles,
        colors,
        pattern,
        fit,
        sleeveLength,
        uid,
        imageUrl,
        imagePublicId
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        clothingInfo.category, clothingInfo.subcategory, JSON.stringify(clothingInfo.styles),
        JSON.stringify(clothingInfo.colors), clothingInfo.pattern, clothingInfo.fit, clothingInfo.sleeveLength,
        uid, imageUrl, imagePublicId
      ],
    );

    return res.status(201).json({
      cid: result.insertId,
      ...clothingInfo,
      imageUrl, 
      imagePublicId,
    });

  } catch (error) {
    console.error("Clothing classification error:", error);

    return res.status(500).json({
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
