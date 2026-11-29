// Map AI requested tool names to real functions
// Determines which functions to execute

import { searchClothing, getWeather } from "./clothingTools.js";

const toolRegistry = {
  searchClothing: (uid, args) => searchClothing(uid, args),
  getWeather: (_uid, args, location) => {
    if (!location) {
      return { error: "User location is unavailable." };
    }
    return getWeather(location, args);
  },
};

export async function executeTool(name, args, uid, location) {
  if (!Object.hasOwn(toolRegistry, name)) {
    throw new Error(`Unknown tool: ${name}`);
  }

  const tool = toolRegistry[name];

  return await tool(uid, args, location);
}
