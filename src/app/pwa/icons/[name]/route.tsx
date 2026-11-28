import { ImageResponse } from "next/og";

/** Ícones do app gerados a partir do logo do site (prata metálico sobre preto). */
const SIZES: Record<string, { size: number; maskable?: boolean }> = {
  "icon-192.png": { size: 192 },
  "icon-512.png": { size: 512 },
  "maskable-512.png": { size: 512, maskable: true },
  "apple-touch-icon.png": { size: 180 },
};

export const dynamic = "force-static";

export function generateStaticParams() {
  return Object.keys(SIZES).map((name) => ({ name }));
}

export async function GET(_req: Request, ctx: RouteContext<"/pwa/icons/[name]">) {
  const { name } = await ctx.params;
  const spec = SIZES[name];
  if (!spec) return new Response("Not found", { status: 404 });
  const { size, maskable } = spec;
  // o iOS arredonda os cantos sozinho; ícones "maskable" precisam de margem de segurança
  const tile = Math.round(size * (maskable ? 0.56 : 0.7));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 30%, #1c1c1e 0%, #000000 70%)",
        }}
      >
        <div
          style={{
            width: tile,
            height: tile,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: tile * 0.28,
            background: "linear-gradient(145deg, #ffffff 0%, #d2d2d7 45%, #8e8e93 100%)",
            boxShadow: `0 ${size * 0.04}px ${size * 0.12}px rgba(255,255,255,0.18)`,
            color: "#000000",
            fontSize: tile * 0.34,
            fontWeight: 800,
            letterSpacing: -tile * 0.01,
            fontFamily: "monospace",
          }}
        >
          {"</>"}
        </div>
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
