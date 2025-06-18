import { NextResponse } from "next/server";
import OpenAI from "openai";

// Init OpenAI with your API key
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Your prompt for sticker generation
const prompt = ` the image is not of a real person Make the subject(s) into a  vinyl sticker sheet of the same subject doing party activities—drinking, dancing, eating cake, blowing a party horn, taking selfies. Use bold lines, smooth shading, thick white borders, and a transparent background. Keep the subject recognizable and print-ready if you cant please give reason why.`

export async function POST(req) {
  try {
    // ── 1) Parse the image from FormData ───────────────
    const form = await req.formData();
    const file = form.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // ── 2) Read image file as buffer ───────────────────
    const buffer = Buffer.from(await file.arrayBuffer());
    const mimeType = file.type || "image/png";
    const base64 = buffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;

    // ── 3) Call OpenAI with prompt + image ─────────────
    const response = await openai.responses.create({
      model: "gpt-4.1",
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: prompt },
            { type: "input_image", image_url: dataUrl },
          ],
        },
      ],
      tools: [{ type: "image_generation" }],
    });

    // ── 4) Get back the base64 sticker image ───────────
    const imageOutput = response.output.find(
      (o) => o.type === "image_generation_call"
    );
    console.log(response)
    if (!imageOutput) {
      return NextResponse.json({ error: "Image generation failed" }, { status: 500 });
    }

    const stickerBase64 = imageOutput.result;
    const stickerUrl = `data:image/png;base64,${stickerBase64}`;

    // ── 5) Return the sticker image URL ────────────────
    return NextResponse.json({ stickerUrl });
  } catch (err) {
    console.error("🔥 /api/stickerize error:", err);
    return NextResponse.json(
      { error: "Internal error", detail: err.message },
      { status: 500 }
    );
  }
}
