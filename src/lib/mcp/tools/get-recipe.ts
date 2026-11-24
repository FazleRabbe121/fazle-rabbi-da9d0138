import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { supabaseForUser } from "../supabase";

export default defineTool({
  name: "get_recipe",
  title: "Read my recipe",
  description: "Read ingredients, method and serving details for one of the connected user's recipes, using an ID from list_recipes. Does not return photos or personal notes.",
  inputSchema: { recipe_id: z.string().uuid().describe("Recipe ID returned by list_recipes.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ recipe_id }, ctx) => {
    const client = await supabaseForUser(ctx);
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("Sign in to read your recipes.");
    const { data, error } = await client.from("recipes").select("id,name,ingredients,steps,glassware,ice_type,garnish,technique,difficulty,prep_time_minutes,abv,servings,flavor_tags").eq("id", recipe_id).eq("user_id", userId).maybeSingle();
    if (error) throw new ToolError("Could not read this recipe. Please try again.");
    if (!data) throw new ToolError("Recipe not found in your account.");
    const recipe = { ...data };
    return { content: [{ type: "text", text: JSON.stringify(recipe) }], structuredContent: { recipe } };
  },
});