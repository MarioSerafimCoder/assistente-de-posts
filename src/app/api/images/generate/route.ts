import { z } from "zod";
import { getBrand } from "@/brands";

const requestSchema = z.object({ brandId: z.string(), subject: z.string().min(3).max(500), visualIntent: z.string().max(300).optional() });

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Descreva a imagem desejada." }, { status: 400 });
  if (!getBrand(parsed.data.brandId)) return Response.json({ error: "Marca não encontrada." }, { status: 404 });
  return Response.json({ error: "Geração por OpenAI desativada pela política de custo zero. Use o acervo local." }, { status: 503 });
}
