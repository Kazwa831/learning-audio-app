const VOICEVOX_BASE_URL = process.env.VOICEVOX_BASE_URL || "http://localhost:50021";

/**
 * テキストをVOICEVOXで音声(wav)に変換する。
 * 将来Google Cloud TTS等に差し替える際は、この関数のシグネチャ(text, speaker) -> Buffer を維持すればよい。
 */
export async function textToSpeech(text, speaker = 1) {
  if (!text || !text.trim()) {
    throw new Error("text is required");
  }

  const queryUrl = new URL("/audio_query", VOICEVOX_BASE_URL);
  queryUrl.searchParams.set("text", text);
  queryUrl.searchParams.set("speaker", String(speaker));

  const queryRes = await fetch(queryUrl, { method: "POST" });
  if (!queryRes.ok) {
    throw new Error(`VOICEVOX audio_query failed: ${queryRes.status} ${await queryRes.text()}`);
  }
  const audioQuery = await queryRes.json();

  const synthesisUrl = new URL("/synthesis", VOICEVOX_BASE_URL);
  synthesisUrl.searchParams.set("speaker", String(speaker));

  const synthesisRes = await fetch(synthesisUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(audioQuery),
  });
  if (!synthesisRes.ok) {
    throw new Error(`VOICEVOX synthesis failed: ${synthesisRes.status} ${await synthesisRes.text()}`);
  }

  return Buffer.from(await synthesisRes.arrayBuffer());
}
