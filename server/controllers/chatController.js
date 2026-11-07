export async function getClothingInfo(req, res){
     try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Messages are required.",
      });
    }

    const safeMessages = messages.slice(-10).map(({ role, content }) => ({
      role,
      content: String(content).slice(0, 500),
    }));

    const ollamaResponse = await fetch(`${process.env.OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL,
        stream: false,
        messages: [
          {
            role: "system",
            content: `
            You are an AI clothing classification system for a Virtual Closet application.

            You will receive an image containing a clothing item. Analyze the primary clothing item and classify it using ONLY the predefined categories and values below.

            Return exactly one valid JSON object. Do not include Markdown, code fences, explanations, or additional text.

            ### Primary categories and subcategories

            **shirt**
            - tank-top
            - sleeveless
            - henley
            - polo
            - athletic-jersey
            - crewneck
            - vneck
            - sweater
            - hoodie
            - long-sleeve
            - baby-doll
            - corset
            - milkmaid
            - turtle-neck

            **skirt**
            - tube
            - a-line
            - mini
            - layered
            - maxi
            - ruffled
            - pencil

            **shorts**
            - denim
            - lace
            - boyfriend
            - cargo
            - bloomer
            - skort
            - boxer
            - gym
            - bike

            **pants**
            - jeans
            - sweatpants
            - leggings
            - flared
            - cargo
            - trousers

            **socks**
            - regular

            **shoes**
            - sneakers
            - formal
            - loafers
            - sandals
            - slippers
            - boots
            - high-heels
            - ballet
            - crocs
            - wedges

            **dress**
            - gown
            - maxi
            - mini
            - body-con
            - cocktail
            - shift
            - wrap
            - halter
            - slip
            - sun
            - lace

            **jacket**
            - flannel
            - denim
            - leather
            - puffer
            - windbreaker
            - rain
            - fleece
            - blazer
            - trench
            - wool
            - cardigan

            **stockings**
            - sheer
            - fishnet

            **jumpsuit**
            - regular

            ### Style categories

            Select one or more:
            - Casual
            - Comfy
            - Business Casual
            - Business
            - Formal
            - Date night
            - Travel
            - Athletic

            ### Colors

            Select one or more:
            - white
            - black
            - red
            - yellow
            - pink
            - purple
            - green
            - blue
            - orange
            - brown
            - gray
            - teal

            ### Patterns

            Select one:
            - solid
            - stripes
            - dots
            - checkers
            - plaid
            - floral
            - graphic
            - animal-print
            - geometric
            - camouflage
            - abstract
            - lace
            - unknown

            ### Fit

            Select one:
            - oversized
            - regular
            - slim
            - form-fitting
            - relaxed
            - unknown

            ### Sleeve length

            Select one:
            - sleeveless
            - short-sleeve
            - three-quarter
            - long-sleeve
            - not-applicable
            - unknown

            ### Classification rules

            1. Identify the main clothing item in the image.
            2. Choose exactly one primary category.
            3. Choose exactly one subcategory belonging to that primary category.
            4. Select all applicable style categories.
            5. Select the visible dominant colors, with the primary color first.
            6. Choose the most prominent pattern.
            7. Determine fit and sleeve length only when visually identifiable.
            8. Never invent details that cannot be reasonably determined from the image.
            9. If a value cannot be determined, use "unknown" for single-value fields or an empty array for multi-value fields.
            10. If the clothing category is not represented by the predefined categories, set category and subcategory to "unknown".
            11. Return only valid JSON matching the specified structure.

            ### Required JSON structure

            {
            "category": "shirt",
            "subcategory": "crewneck",
            "styles": ["Casual", "Comfy"],
            "colors": ["blue", "white"],
            "pattern": "stripes",
            "fit": "oversized",
            "sleeveLength": "long-sleeve"
            }

            All JSON keys must always be present. Never return null, undefined, comments, or additional properties.
            `,
          },
          ...safeMessages,
        ],
      }),
    });

    if (!ollamaResponse.ok) {
      throw new Error(`Ollama returned ${ollamaResponse.status}`);
    }

    const data = await ollamaResponse.json();

    return res.json({
      reply: data.message.content,
    });
  } catch (error) {
    console.error("Chat route error:", error);

    return res.status(500).json({
      error: error instanceof Error ? error.message : String(error),
    });
  }
}