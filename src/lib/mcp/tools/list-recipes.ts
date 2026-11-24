import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "list_recipes",
  title: "List my recipes",
  description: "List up to 100 of the connected user's private Recipe Book recipes, optionally favourites only; excludes ZENVIK device data.",
  inputSchema: { favorites_only: z.boolean().optional().describe("Return only favourite recipes."), limit: z.number().int().min(1).max(100).default(50).describe("Maximum recipes to return, from 1 to 100.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ favorites_only, limit }, ctx) => {
    const client = await supabaseForUser(ctx);
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("Sign in to read your recipes.");
    let query = client.from("recipes").select("id,name,category_id,technique,difficulty,servings,is_favorite").eq("user_id", userId).order("created_at", { ascending: false }).limit(limit);
    if (favorites_only) query = query.eq("is_favorite", true);
    const { data, error } = await query;
    if (error) throw new ToolError("Could not read your recipes. Please reconnect and try again.");
    const recipes = data.map((r) => ({ id: r.id, name: r.name, category_id: r.category_id, technique: r.technique, difficulty: r.difficulty, servings: r.servings, is_favorite: r.is_favorite }));
    return { content: [{ type: "text", text: JSON.stringify(recipes) }], structuredContent: { recipes } };
  },
});