// app/page.js
"use client";

import { useState, useRef } from "react";

export default function Page() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [stickerUrl, setStickerUrl] = useState(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();

  // Handle file selection (click or drop)
  const handleFiles = (f) => {
    const valid = f && ["image/png", "image/jpeg"].includes(f.type);
    if (!valid) return alert("Only PNG/JPEG images allowed.");
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStickerUrl(null);
    setDescription("");
  };

  const onFileChange = (e) => handleFiles(e.target.files?.[0]);
  const onDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files[0]);
  };

  const makeSticker = async () => {
    if (!file) return alert("Pick or drop an image first");
    setLoading(true);

    const form = new FormData();
    form.append("image", file);
    form.append(
      "prompt",
      "Create a sticker sheet of five, featuring the same subject transformed into vinyl-style cartoon stickers. Use bold outlines, smooth shading, a thick white die-cut border, and a transparent background for each sticker. Depict the subject doing different fun party activities, such as wearing a party hat and holding a drink, laughing and dancing with arms raised, sitting at a table eating cake, throwing confetti or blowing a party horn, taking a selfie or posing with friends. Keep the subject recognizable in each scene (e.g., hairstyle, outfit, accessories). Make each sticker clean and high-quality, ready for print on a party-themed sticker sheet."
    );

    try {
      const res = await fetch("/api/edit-photo", {
        method: "POST",
        body: form,
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.detail || payload.error);
      setDescription(payload.description);
      setStickerUrl(payload.stickerUrl);
    } catch (err) {
      console.error(err);
      alert(err.message || "Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-800 text-center">
          🎨 Vinyl-Sticker Generator
        </h1>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => inputRef.current.click()}
          className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer bg-white shadow hover:border-gray-400 transition"
        >
          {preview ? (
            <img
              src={preview}
              className="mx-auto max-h-48 object-contain"
              alt="preview"
            />
          ) : (
            <p className="text-gray-500">
              Drag & drop an image here, or{" "}
              <button
                onClick={() => inputRef.current.click()}
                className="text-blue-600 hover:underline"
              >
                browse files
              </button>
            </p>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={onFileChange}
          />
        </div>

        {/* Action Button */}
        <button
          onClick={makeSticker}
          disabled={loading || !file}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium ${
            loading || !file
              ? "bg-gray-300 text-gray-600 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          } transition`}
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8H4z"
                />
              </svg>
              Generating…
            </>
          ) : (
            "Make Sticker"
          )}
        </button>

        {/* Description */}
        {description && (
          <div className="bg-white rounded-lg p-4 shadow">
            <h2 className="font-semibold text-gray-700">AI Description:</h2>
            <p className="mt-2 text-gray-600">{description}</p>
          </div>
        )}

        {/* Result */}
        {stickerUrl && (
          <div className="bg-white rounded-lg p-4 shadow space-y-2">
            <h2 className="font-semibold text-gray-700">Your Sticker:</h2>
            <img
              src={stickerUrl}
              alt="sticker"
              className="w-full rounded-md border"
            />
          </div>
        )}
      </div>
    </main>
  );
}
