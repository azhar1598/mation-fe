import { NextRequest, NextResponse } from "next/server";

type PexelsPhoto = {
  id: number;
  alt?: string;
  photographer?: string;
  src?: {
    medium?: string;
    large?: string;
    large2x?: string;
    portrait?: string;
  };
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const proxyUrl = searchParams.get("proxy")?.trim();

  if (proxyUrl) {
    let parsed: URL;
    try {
      parsed = new URL(proxyUrl);
    } catch {
      return NextResponse.json({ message: "Invalid image URL." }, { status: 400 });
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== "images.pexels.com") {
      return NextResponse.json({ message: "Only Pexels image URLs are allowed." }, { status: 400 });
    }
    const upstream = await fetch(parsed.href, { cache: "force-cache" });
    if (!upstream.ok) {
      return NextResponse.json({ message: "Could not load Pexels image." }, { status: 502 });
    }
    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const buffer = await upstream.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  const apiKey = process.env.PEXELS_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { message: "PEXELS_API_KEY is not configured in admin-hub/.env." },
      { status: 503 },
    );
  }

  const query = searchParams.get("query")?.trim() || "islamic architecture calm";
  const perPage = Math.min(24, Math.max(4, Number(searchParams.get("per_page")) || 12));

  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", query);
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("orientation", "portrait");

  const upstream = await fetch(url.href, {
    headers: { Authorization: apiKey },
    next: { revalidate: 300 },
  });

  if (!upstream.ok) {
    return NextResponse.json(
      { message: `Pexels search failed (${upstream.status}).` },
      { status: 502 },
    );
  }

  const data = (await upstream.json()) as { photos?: PexelsPhoto[] };
  const photos = (data.photos ?? [])
    .map((photo) => {
      const full = photo.src?.portrait || photo.src?.large2x || photo.src?.large || "";
      const thumb = photo.src?.medium || full;
      if (!full) return null;
      return {
        id: photo.id,
        alt: photo.alt || "Pexels photo",
        photographer: photo.photographer || "Pexels",
        thumb,
        proxyUrl: `/api/pexels?proxy=${encodeURIComponent(full)}`,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return NextResponse.json({ photos });
}
