// Map AI requested tool names to real functions
// Determines which functions to execute

import { searchClothing } from "./clothingTools.js";

const toolRegistry = {
  searchClothing,
};

export async function executeTool(name, args, uid) {
  if (!Object.hasOwn(toolRegistry, name)) {
    throw new Error(`Unknown tool: ${name}`);
  }

  const tool = toolRegistry([name]);

  return await tool(uid, args);
}
