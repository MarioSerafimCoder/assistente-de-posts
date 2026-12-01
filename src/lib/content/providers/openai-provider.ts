import type OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { getTemplatesForBrand } from "@/templates/registry";
import type { StructureContentRequest, StructuredPost } from "@/types/content";
import type { ContentProvider } from "../content-provider";
import { structuredPostOutputSchema } from "../content-schema";
import { buildContentRequestPrompt, CONTENT_EDITOR_PROMPT, normalizeAIOutput } from "./ai-shared";

export function getOptionalOpenAIClient(): OpenAI {
  throw new Error("OPENAI_DISABLED_ZERO_COST_POLICY");
}

export class OpenAIContentProvider implements ContentProvider {
  readonly id = "openai" as const;
  readonly name = "OpenAI";

  async isAvailable(): Promise<boolean> { return false; }

  async structureContent(request: StructureContentRequest): Promise<StructuredPost> {
    const response = await getOptionalOpenAIClient().responses.parse({
      model: process.env.OPENAI_MODEL || "gpt-5.6-terra",
      reasoning: { effort: (process.env.OPENAI_REASONING_EFFORT || "low") as "none" | "low" | "medium" | "high" | "xhigh" | "max" },
      safety_identifier: "assistente-posts-local-v2",
      input: [
        { role: "developer", content: CONTENT_EDITOR_PROMPT },
        { role: "user", content: buildContentRequestPrompt(request, getTemplatesForBrand(request.brandId)) },
      ],
      text: { format: zodTextFormat(structuredPostOutputSchema, "structured_post") },
    });
    return normalizeAIOutput(structuredPostOutputSchema.parse(response.output_parsed), request);
  }
}
