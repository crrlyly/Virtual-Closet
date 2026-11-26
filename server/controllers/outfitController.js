import { outfitPrompt } from "../prompts/outfitPrompt.js";
import { callOllama } from "../services/ollamaService.js";
import { searchClothing } from "../tools/clothingTools.js";
import { executeTool } from "../tools/toolRegistry.js";
import { tools } from "../tools/toolDefinition.js";

export async function testSearchClothing(req, res) {
  try {
    const uid = req.session?.userId;

    if (!uid) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const results = await searchClothing(uid, req.body);

    return res.json(results);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Unable to search clothing",
    });
  }
}

export async function generateOutfit(req, res) {
  try {
    const uid = req.session?.userId;

    if (!uid) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const { message } = req.body ?? {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "A message is required",
      });
    }

    const messages = [
      {
        role: "system",
        content: outfitPrompt,
      },
      {
        role: "user",
        content: message,
      },
    ];

    const response = await callOllama(messages, tools);

    console.log("AI response: ", JSON.stringify(response.message, null, 2));

    const toolCalls = response.message?.tool_calls;

    if (!toolCalls?.length) {
      return res.json({
        message: response.message?.content,
        toolCalls: [],
      });
    }

    const toolResults = [];

    for (const toolCall of toolCalls) {
      const { name, arguments: args } = toolCall.function;

      console.log("Tool name: ", name);
      console.log("Tool arguments: ", args);

      const result = await executeTool(name, args, uid);

      toolResults.push({
        name,
        arguments: args,
        result,
      });
    }

    return res.json({
      toolResults,
    });
  } catch (error) {
    console.error("Outfit generation error: ", error)

    return res.status(500).json({
      error: "Unable to generate outfit."
    })
  }
}
