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
    // authenticate
    const uid = req.session?.userId;

    if (!uid) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    // get user message
    const { message, location } = req.body ?? {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "A message is required",
      });
    }

    //eventually should get the user's timezone from the frontend.
    const currentDate = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    // create base messages
    const messages = [
      {
        role: "system",
        content: `${outfitPrompt}\nCurrent date: ${currentDate}`,
      },
      {
        role: "user",
        content: message,
      },
    ];

    const toolResults = []; //array that stores the results of all the functions the AI requested
    const MAX_STEPS = 15;

    for (let step = 0; step < MAX_STEPS; step++) {
      console.log(`\n========== STEP ${step + 1} ==========`);

      // console.log("Current messages:", JSON.stringify(messages, null, 2));

      // call ollama through api
      const response = await callOllama(messages, tools);

      console.log("Model:", response.model);
      console.log("Done reason:", response.done_reason);
      console.log("Input tokens:", response.prompt_eval_count);
      console.log("Output tokens:", response.eval_count);
      console.log("Tool calls:", response.message?.tool_calls);

      if (!response?.message) {
        return res.status(502).json({
          error: "Invalid response from AI model.",
        });
      }

      // console.log("AI response: ", JSON.stringify(response.message, null, 2));

      // store AI's message in messages array
      messages.push(response.message);

      const toolCalls = response.message?.tool_calls; //an array of tool calls the AI requested to run

      //if no tool calls then return results of the previous tools
      if (!toolCalls?.length) {
        console.log("Agent finished.");
        console.log("Total AI calls: ", step + 1);
        console.log("Total tool executions: ", toolResults.length);

        console.log(response.message?.content);

        return res.json({
          message: response.message?.content,
          toolResults,
        });
      }

      for (const toolCall of toolCalls) {
        const { name, arguments: args } = toolCall.function;

        console.log("Tool name: ", name);
        console.log("Tool arguments: ", args);

        const result = await executeTool(name, args, uid, location);

        // console.log("Tool result:", JSON.stringify(result, null, 2));

        toolResults.push({
          name,
          arguments: args,
          result,
        });

        messages.push({
          role: "tool",
          tool_name: name,
          content: JSON.stringify(result),
        });
      }
    }

    return res.status(502).json({
      error: "Maximum agent steps reached.",
    });
  } catch (error) {
    console.error("Outfit generation error: ", error);

    return res.status(500).json({
      error: "Unable to generate outfit.",
    });
  }
}
