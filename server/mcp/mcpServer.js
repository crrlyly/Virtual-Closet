import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

const server = new McpServer({
  name: "virtual-closet",
  version: "1.0.0",
});

server.registerTool(
  "getClosetCategories",
  {
    description: "Retrieve available clothing categories",
    inputSchema: z.object({}),
  },
  async () => {
    const categories = ["shirt", "pants", "jacket", "shoes", "dress"];

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(categories),
        },
      ],
    };
  },
);

const transport = new StdioServerTransport();

await server.connect(transport);
