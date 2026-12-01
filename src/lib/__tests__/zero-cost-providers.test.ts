import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as generateImage } from "@/app/api/images/generate/route";
import { GET as searchImages } from "@/app/api/images/search/route";
import { OpenAIContentProvider, getOptionalOpenAIClient } from "@/lib/content/providers/openai-provider";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("zero-cost provider guards", () => {
  it("keeps OpenAI unavailable even when an API key is configured", async () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-test-only");
    const provider = new OpenAIContentProvider();
    expect(await provider.isAvailable()).toBe(false);
    expect(() => getOptionalOpenAIClient()).toThrow("OPENAI_DISABLED_ZERO_COST_POLICY");
  });

  it("blocks image generation before any OpenAI request", async () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-test-only");
    vi.stubEnv("OPENAI_IMAGE_MODEL", "gpt-image-test");
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const response = await generateImage(new Request("https://example.test/api/images/generate", {
      method: "POST",
      body: JSON.stringify({ brandId: "granistone", subject: "Uma composição editorial" }),
      headers: { "Content-Type": "application/json" },
    }));
    expect(response.status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });

  it("rejects oversized Pexels queries before contacting the provider", async () => {
    vi.stubEnv("PEXELS_API_KEY", "pexels-test-only");
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const query = "a".repeat(121);
    const response = await searchImages(new Request("https://example.test/api/images/search?q=" + query));
    expect(response.status).toBe(400);
    expect(network).not.toHaveBeenCalled();
  });

  it("caches bounded Pexels searches and falls back to local assets on provider failure", async () => {
    vi.stubEnv("PEXELS_API_KEY", "pexels-test-only");
    const network = vi.fn(async () => new Response("unavailable", { status: 429 }));
    vi.stubGlobal("fetch", network);
    const response = await searchImages(new Request("https://example.test/api/images/search?q=editorial"));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ pexelsConfigured: true, warning: expect.any(String) });
    expect(network).toHaveBeenCalledOnce();
    expect(network.mock.calls[0][1]).toMatchObject({ cache: "force-cache", next: { revalidate: 3600 } });
  });
});
