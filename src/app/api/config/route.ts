import { getLocalAIStatus } from "@/lib/content/providers/local-ai-provider";

export const dynamic = "force-dynamic";

export async function GET() {
  const localAI = await getLocalAIStatus();
  return Response.json({
    defaultProvider: "rules",
    openaiConfigured: false,
    pexelsConfigured: Boolean(process.env.PEXELS_API_KEY),
    model: process.env.OPENAI_MODEL || "gpt-5.6-terra",
    imageModel: process.env.OPENAI_IMAGE_MODEL || "",
    imageAiConfigured: false,
    localAI,
  });
}
