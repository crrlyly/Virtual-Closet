import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({
  name: "virutal-closet-client",
  version: "1.0.0",
});

const transport = new StdioClientTransport({
  command: "node",
  args: ["mcp/mcpServer.js"],
});

await client.connect(transport);

try {
  //Dynamically discovers the tools registered on the MCP server.
  const { tools } = await client.listTools();

  console.log("Available tools: ", JSON.stringify(tools, null, 2));

  //Requests that the MCP server execute a particular tool.
  const result = await client.callTool({
    name: "getClosetCategories",
    arguments: {},
  });

  console.log("Tool result: ", JSON.stringify(result, null, 2));
} finally {
  await client.close();
}
