import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_recipe_categories",
  title: "List recipe categories",
  description: "List the Recipe Book categories available to the connected signed-in user.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async (_args, ctx) => {
    const client = await supabaseForUser(ctx);
    const { data, error } = await client.from("categories").select("id,name").order("sort_order").limit(100);
    if (error) throw new ToolError("Could not read recipe categories.");
    const categories = data.map(({ id, name }) => ({ id, name }));
    return { content: [{ type: "text", text: JSON.stringify(categories) }], structuredContent: { categories } };
  },
});