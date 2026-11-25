// Describe available tools to the AI


export const tools = [
  {
    type: "function",
    function: {
      name: "searchClothing",
      description:
        "Search the authenticated user's wardrobe for clothing items that match the provided filters. All filters are optional.",
      parameters: {
        type: "object",
        properties: {
          category: {
            type: "string",
            description: "The clothing category.",
            enum: [
              "shirt",
              "skirt",
              "shorts",
              "pants",
              "socks",
              "shoes",
              "dress",
              "jacket",
              "stockings",
              "jumpsuit",
            ],
          },
          subcategory: {
            type: "string",
            description: "The specific type of clothing.",
          },
          styles: {
            type: "array",
            items: {
              type: "string",
              enum: [
                "Casual",
                "Comfy",
                "Business Casual",
                "Business",
                "Formal",
                "Date night",
                "Travel",
                "Athletic",
              ],
            },
            description: "Match at least one of these styles.",
          },
          colors: {
            type: "string",
            enum: [
              "white",
              "black",
              "red",
              "yellow",
              "pink",
              "purple",
              "green",
              "blue",
              "orange",
              "brown",
              "gray",
              "teal",
            ],
            description: "Match at least one of these colors."
          },
          excludeColors:{
            type: "array",
            items: {
                type: "string"
            },
            description: "Exclude items containing any of these colors."
          },
          patterns: {
            type: "string",
          },
          fit: {
            type: "string"
          },
          sleeveLength: {
            type: "string"
          },
          limit: {
            type: "integer",
            minimum: 1,
            maximum: 20,
            description: "Maximum number of clothing items to return."
          },
          offset: {
            type: "integer",
            minimum: 0,
            description: "Number of results to skip for pagination."
          }
        },
        required: [],
        additionalProperties: false
      },
    },
  },
];
