import { useState, useRef, useCallback, useEffect } from "react";

const PHOTO_STYLES = [
  { label: "Outdoor Adventure", icon: "🏔️", desc: "Hiking, beach, nature vibes" },
  { label: "City Lifestyle", icon: "🏙️", desc: "Coffee shops, streets, rooftops" },
  { label: "Social & Fun", icon: "🎉", desc: "Events, laughing, good energy" },
  { label: "Hobbies & Passions", icon: "🎨", desc: "Cooking, music, art, sports" },
  { label: "Relaxed & Candid", icon: "📸", desc: "Casual, genuine moments" },
  { label: "Travel & Culture", icon: "✈️", desc: "Landmarks, cultural experiences" },
];

function getMockProfile() {
  const variants = [
    {
      vibe_tags: ["adventurous", "warm", "curious"],
      style_summary: "Relaxed, approachable style with a touch of adventure.",
      profile_answers: {
        "My ideal Sunday": "Slow morning with coffee, a long walk somewhere green, and dinner with friends.",
        "A life goal of mine": "To live in another country for a year and learn the language.",
        "We'll get along if": "You like deep chats and don't mind last-minute plans.",
        "My most controversial opinion": "Pineapple on pizza is underrated.",
        "My simple pleasures": "Fresh bread, good playlists, and sunny windowsills.",
        "Dating me is like": "A mix of cozy nights in and spontaneous day trips.",
      },
      photo_prompts: [
        "Professional portrait photo of a person with a friendly smile on a mountain hiking trail, golden hour light, outdoor gear, candid, photorealistic, 85mm lens, bokeh background",
        "Professional portrait photo of a person at a trendy rooftop cafe in a city, natural light, stylish casual outfit, photorealistic, 85mm lens",
        "Professional portrait photo of a person at a fun social gathering, laughing candidly, warm ambient light, photorealistic, 85mm lens",
        "Professional portrait photo of a person cooking in a bright kitchen, natural indoor light, apron, photorealistic, 85mm lens",
        "Professional portrait photo of a person relaxing in a park, casual outfit, candid moment, soft light, photorealistic, 85mm lens",
        "Professional portrait photo of a person at a beautiful travel destination, landmark background, golden hour, photorealistic, 85mm lens",
      ],
    },
    {
      vibe_tags: ["creative", "thoughtful", "easygoing"],
      style_summary: "Casual and creative with a laid-back vibe.",
      profile_answers: {
        "My ideal Sunday": "Brunch, a museum or a park, then something creative at home.",
        "A life goal of mine": "To publish something I've written or make something people use every day.",
        "We'll get along if": "You appreciate good food and bad puns.",
        "My most controversial opinion": "The book is almost always better than the movie.",
        "My simple pleasures": "Rain on the window, a perfect song, and someone who gets my references.",
        "Dating me is like": "Low-key adventures and lots of laughter.",
      },
      photo_prompts: [
        "Professional portrait photo of a person on a mountain hiking trail, golden hour light, outdoor gear, candid smile, photorealistic, 85mm lens, bokeh background",
        "Professional portrait photo of a person at a trendy rooftop cafe, natural light, stylish outfit, photorealistic, 85mm lens",
        "Professional portrait photo of a person at a fun social gathering, laughing candidly, warm ambient light, photorealistic, 85mm lens",
        "Professional portrait photo of a person doing a creative hobby like painting, natural indoor light, photorealistic, 85mm lens",
        "Professional portrait photo of a person relaxing at home, casual outfit, candid moment, soft light, photorealistic, 85mm lens",
        "Professional portrait photo of a person at a travel destination, landmark background, golden hour, photorealistic, 85mm lens",
      ],
    },
  ];
  return variants[Math.floor(Math.random() * variants.length)];
}

export default function App() {
  const [step, setStep] = useState("upload");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMediaType, setImageMediaType] = useState("image/jpeg");
  const [results, setResults] = useState(null);
  const [generatedPhotos, setGeneratedPhotos] = useState([]);
  const [generatingPhotos, setGeneratingPhotos] = useState(false);
  const [photoGenMsg, setPhotoGenMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(null);
  const fileRef = useRef();
  const mountedRef = useRef(true);

  useEffect(() => () => { mountedRef.current = false; }, []);

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, WEBP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image too large. Please use an image under 5MB.");
      return;
    }
    setError(null);
    setImageMediaType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e?.target?.result;
      if (!result || typeof result !== "string") return;
      setUploadedImage(result);
      const base64 = result.split(",")[1];
      if (base64) setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  }, []);

  const copyToClipboard = (text, id) => {
    if (text == null || text === "") return;
    navigator.clipboard.writeText(String(text)).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    }).catch(() => {});
  };

  const uploadSelfieForUrl = async () => {
    try {
      const blob = await fetch(`data:${imageMediaType};base64,${imageBase64}`).then((r) => r.blob());
      const fd = new FormData();
      fd.append("file", blob, "selfie.jpg");
      const r = await fetch("https://0x0.st", { method: "POST", body: fd });
      if (!r.ok) throw new Error("Upload failed");
      return await r.text();
    } catch {
      return `data:${imageMediaType};base64,${imageBase64}`;
    }
  };

  const generatePhotos = async () => {
    if (!results?.photo_prompts?.length || !imageBase64) return;
    setGeneratingPhotos(true);
    setError(null);
    const INSTANT_ID_VERSION = "zsxkib/instant-id:2e4785a4d80dadf580077b2244c8d7c05d8e3faac04a04c02d8e099dd2876789";
    setPhotoGenMsg("Preparing your photo...");
    const imageUrl = await uploadSelfieForUrl();
    if (!mountedRef.current) {
      setGeneratingPhotos(false);
      setPhotoGenMsg("");
      return;
    }
    const photos = [];

    for (let i = 0; i < Math.min(6, results.photo_prompts.length); i++) {
      if (!mountedRef.current) break;
      setPhotoGenMsg(`Generating photo ${i + 1} of 6...`);
      try {
        const createRes = await fetch("/api/replicate/predictions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            version: INSTANT_ID_VERSION,
            input: {
              image: imageUrl,
              prompt: results.photo_prompts[i] + ", photorealistic, 85mm lens, professional portrait, high quality",
              negative_prompt: "blurry, low quality, distorted, deformed, ugly, bad anatomy",
              guidance_scale: 7.5,
              num_inference_steps: 30,
            },
          }),
        });

        if (!createRes.ok) {
          const errData = await createRes.json().catch(() => ({}));
          if (createRes.status === 401) {
            throw new Error("Add REPLICATE_API_TOKEN to .env for AI photos. Free at replicate.com");
          }
          const detail = errData?.detail;
          const msg = Array.isArray(detail) ? detail[0] : typeof detail === "string" ? detail : null;
          throw new Error(msg || errData?.error || `API error ${createRes.status}`);
        }

        const pred = await createRes.json();
        let status = pred.status;
        let getUrl = pred.urls?.get;
        if (!getUrl) throw new Error("Invalid API response");
        if (getUrl.includes("api.replicate.com")) {
          getUrl = getUrl.replace("https://api.replicate.com/v1/", "/api/replicate/");
        }

        while (status !== "succeeded" && status !== "failed" && status !== "canceled") {
          await new Promise((r) => setTimeout(r, 1500));
          if (!mountedRef.current) break;
          const pollRes = await fetch(getUrl);
          const pollData = await pollRes.json().catch(() => ({}));
          status = pollData?.status ?? status;
          if (status === "succeeded" && pollData.output != null) {
            const out = Array.isArray(pollData.output) ? pollData.output[0] : pollData.output;
            const url = typeof out === "string" ? out : (out?.url ?? (typeof out?.url === "function" ? out.url() : out));
            photos[i] = typeof url === "string" ? url : null;
            break;
          }
          if (status === "failed") {
            const d = pollData.detail;
            const errMsg = pollData.error ?? (Array.isArray(d) ? d[0] : d) ?? "Generation failed";
            throw new Error(typeof errMsg === "string" ? errMsg : "Generation failed");
          }
        }

        if (status === "succeeded" && !photos[i] && pred.output != null) {
          const out = Array.isArray(pred.output) ? pred.output[0] : pred.output;
          const url = typeof out === "string" ? out : (out?.url ?? (typeof out?.url === "function" ? out.url() : out));
          photos[i] = typeof url === "string" ? url : null;
        }
        if (!mountedRef.current) break;
      } catch (err) {
        if (mountedRef.current) {
          setError(err.message || "Photo generation failed");
          setGeneratingPhotos(false);
          setPhotoGenMsg("");
        }
        return;
      }
    }

    if (mountedRef.current) {
      setGeneratedPhotos(photos.filter(Boolean));
      setGeneratingPhotos(false);
      setPhotoGenMsg("");
    }
  };

  const generateProfile = async () => {
    if (!imageBase64) return;
    setLoading(true);
    setError(null);
    setStep("loading");

    const useMock = async () => {
      setLoadingMsg("Using demo mode (no API key)...");
      await new Promise((r) => setTimeout(r, 1500));
      return getMockProfile();
    };

    try {
      setLoadingMsg("Analyzing your photo with AI...");

      const res = await fetch("/api/anthropic/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{
            role: "user",
            content: [
              {
                type: "image",
                source: { type: "base64", media_type: imageMediaType, data: imageBase64 }
              },
              {
                type: "text",
                text: `You are a dating profile expert. Analyze this photo and return ONLY a raw JSON object (no markdown, no backticks, no explanation):

{
  "vibe_tags": ["adjective1", "adjective2", "adjective3"],
  "style_summary": "one sentence about their style",
  "profile_answers": {
    "My ideal Sunday": "answer here",
    "A life goal of mine": "answer here",
    "We'll get along if": "answer here",
    "My most controversial opinion": "answer here",
    "My simple pleasures": "answer here",
    "Dating me is like": "answer here"
  },
  "photo_prompts": [
    "Professional portrait photo of a [describe person's appearance] on a mountain hiking trail, golden hour light, outdoor gear, candid smile, photorealistic, 85mm lens, bokeh background",
    "Professional portrait photo of a [describe person's appearance] at a trendy rooftop cafe in a city, natural light, stylish outfit, photorealistic, 85mm lens",
    "Professional portrait photo of a [describe person's appearance] at a fun social gathering, laughing candidly, warm ambient light, photorealistic, 85mm lens",
    "Professional portrait photo of a [describe person's appearance] doing a creative hobby like cooking or painting, natural indoor light, photorealistic, 85mm lens",
    "Professional portrait photo of a [describe person's appearance] relaxing in a park or at home, casual outfit, candid moment, soft light, photorealistic, 85mm lens",
    "Professional portrait photo of a [describe person's appearance] at a beautiful travel destination, landmark background, golden hour, photorealistic, 85mm lens"
  ]
}`
              }
            ]
          }]
        })
      });

      let parsed;
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 401 || res.status === 403) {
          parsed = await useMock();
        } else {
          const msg = errData?.error?.message ?? (Array.isArray(errData?.detail) ? errData.detail[0] : errData?.detail) ?? `API error ${res.status}`;
          throw new Error(typeof msg === "string" ? msg : "API error");
        }
      } else {
        const data = await res.json().catch(() => ({}));
        const rawText = data?.content?.[0]?.text ?? "";
        try {
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          if (!jsonMatch) throw new Error("No JSON in response");
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          parsed = await useMock();
        }
      }

      if (!mountedRef.current) return;
      setResults(parsed);
      setStep("results");
    } catch (err) {
      const needFallback = err.message === "Failed to fetch" || err.message.includes("fetch") || err.message.includes("API key");
      if (needFallback) {
        const parsed = await useMock();
        if (mountedRef.current) {
          setResults(parsed);
          setStep("results");
        }
      } else if (mountedRef.current) {
        setError(err.message || "Something went wrong. Please try again.");
        setStep("upload");
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
        setLoadingMsg("");
      }
    }
  };

  const reset = () => {
    setStep("upload"); setResults(null); setGeneratedPhotos([]);
    setUploadedImage(null); setImageBase64(null); setError(null);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #0d0d1a 0%, #1a0a2e 50%, #0d1a2e 100%)",
      fontFamily: "'Outfit', sans-serif",
      color: "#fff",
      padding: "24px 16px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .glass { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; backdrop-filter: blur(16px); }
        .btn { background: linear-gradient(135deg, #ff4d8d, #c026d3); border: none; border-radius: 50px; color: #fff; font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 16px; padding: 15px 36px; cursor: pointer; transition: all 0.25s; box-shadow: 0 4px 24px rgba(255,77,141,0.35); width: 100%; }
        .btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(255,77,141,0.55); }
        .btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .upload-zone { border: 2px dashed rgba(255,77,141,0.4); border-radius: 18px; padding: 52px 24px; text-align: center; cursor: pointer; transition: all 0.25s; }
        .upload-zone:hover, .upload-zone.drag { border-color: #ff4d8d; background: rgba(255,77,141,0.07); }
        .tag { display: inline-block; background: rgba(255,77,141,0.15); border: 1px solid rgba(255,77,141,0.35); border-radius: 50px; padding: 5px 14px; font-size: 13px; color: #ff8ab8; margin: 3px; }
        .answer-card { background: rgba(255,77,141,0.07); border: 1px solid rgba(255,77,141,0.2); border-radius: 14px; padding: 18px 20px; margin-bottom: 12px; }
        .prompt-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 18px; margin-bottom: 12px; }
        .copy-btn { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); border-radius: 8px; color: #ccc; font-size: 12px; padding: 5px 12px; cursor: pointer; font-family: 'Outfit', sans-serif; transition: all 0.2s; white-space: nowrap; flex-shrink: 0; }
        .copy-btn:hover { background: rgba(255,77,141,0.25); color: #fff; }
        .copy-btn.copied { background: rgba(0,200,100,0.2); color: #4ade80; }
        .spinner { width: 44px; height: 44px; border: 3px solid rgba(255,77,141,0.2); border-top-color: #ff4d8d; border-radius: 50%; animation: spin 0.75s linear infinite; margin: 0 auto 28px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .fade { animation: fadeUp 0.4s ease; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: #ff4d8d; display: inline-block; animation: bounce 0.9s infinite alternate; opacity: 0.3; }
        @keyframes bounce { to { opacity:1; transform:translateY(-7px); } }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "36px" }}>
        <div style={{ fontSize: "44px", marginBottom: "10px" }}>💘</div>
        <h1 style={{ fontSize: "clamp(30px, 6vw, 46px)", fontWeight: 800, letterSpacing: "-1.5px" }}>
          Profile<span style={{ color: "#ff4d8d" }}>AI</span>
        </h1>
        <p style={{ color: "rgba(255,255,255,0.45)", marginTop: "10px", fontSize: "15px" }}>
          Upload a selfie · Get profile answers + 6 AI-generated photos (with your face)
        </p>
      </div>

      <div style={{ maxWidth: "720px", margin: "0 auto" }}>

        {/* UPLOAD */}
        {step === "upload" && (
          <div className="fade">
            <div className="glass" style={{ padding: "28px" }}>
              <div
                className={`upload-zone${dragOver ? " drag" : ""}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer?.files?.[0]); }}
              >
                {uploadedImage ? (
                  <>
                    <img src={uploadedImage} alt="preview" style={{ width: 140, height: 140, objectFit: "cover", borderRadius: 14, marginBottom: 14, border: "3px solid #ff4d8d" }} />
                    <p style={{ color: "#4ade80", fontWeight: 600, marginBottom: 4 }}>✓ Photo ready!</p>
                    <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>Click to swap</p>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 54, marginBottom: 14 }}>🤳</div>
                    <p style={{ fontWeight: 600, fontSize: 17, marginBottom: 8 }}>Drop your selfie here</p>
                    <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>or click to browse · JPG · PNG · WEBP · max 5MB</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files?.[0])} />

              {error && (
                <div style={{ background: "rgba(255,60,60,0.1)", border: "1px solid rgba(255,60,60,0.3)", borderRadius: 12, padding: "12px 16px", marginTop: 16, color: "#fca5a5", fontSize: 14 }}>
                  ⚠️ {error}
                </div>
              )}

              <button className="btn" onClick={generateProfile} disabled={!uploadedImage} style={{ marginTop: 22 }}>
                ✨ Generate My Dating Profile
              </button>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginTop: 28 }}>
                {[
                  { icon: "🔍", t: "Analyze", d: "AI reads your photo & vibe" },
                  { icon: "📝", t: "Craft", d: "Writes 6 prompt answers" },
                  { icon: "📸", t: "Photos", d: "6 AI photos with your face" },
                ].map((s, i) => (
                  <div key={i} style={{ textAlign: "center", padding: "14px 6px", background: "rgba(255,255,255,0.03)", borderRadius: 12 }}>
                    <div style={{ fontSize: 26, marginBottom: 6 }}>{s.icon}</div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{s.t}</div>
                    <div style={{ color: "rgba(255,255,255,0.38)", fontSize: 12 }}>{s.d}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LOADING */}
        {step === "loading" && (
          <div className="fade" style={{ textAlign: "center", padding: "80px 24px" }}>
            <div className="spinner" />
            <h2 style={{ fontWeight: 700, fontSize: 24, marginBottom: 10 }}>Crafting your profile...</h2>
            <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 15, marginBottom: 28 }}>{loadingMsg}</p>
            <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
              {[0,1,2].map(i => <div key={i} className="dot" style={{ animationDelay: `${i * 0.22}s` }} />)}
            </div>
          </div>
        )}

        {/* RESULTS */}
        {step === "results" && results && (
          <div className="fade">
            {/* Summary */}
            <div className="glass" style={{ padding: "20px 24px", marginBottom: 20, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
              <img src={uploadedImage} alt="you" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: "50%", border: "3px solid #ff4d8d", flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>Your Profile</div>
                <div>{results.vibe_tags?.map((t, i) => <span key={i} className="tag">{t}</span>)}</div>
                {results.style_summary && <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 13, marginTop: 6 }}>{results.style_summary}</p>}
              </div>
            </div>

            {/* Generate Photos button */}
            {generatedPhotos.length === 0 && !generatingPhotos && (
              <div style={{ marginBottom: 20 }}>
                <button className="btn" onClick={generatePhotos} style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)", boxShadow: "0 4px 24px rgba(34,197,94,0.35)" }}>
                  📸 Generate 6 Profile Photos (with your face)
                </button>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 8, textAlign: "center" }}>
                  Add REPLICATE_API_TOKEN to .env · Free at <a href="https://replicate.com" target="_blank" rel="noopener noreferrer" style={{ color: "#4ade80" }}>replicate.com</a>
                </p>
              </div>
            )}

            {/* Answers */}
            <div className="glass" style={{ padding: "24px", marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>📝 Your Hinge / Tinder Answers</h3>
              {results.profile_answers && Object.entries(results.profile_answers).map(([q, a], i) => (
                <div key={i} className="answer-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.8px", color: "#ff8ab8", fontWeight: 600, marginBottom: 6 }}>{q}</div>
                      <p style={{ fontSize: 15, lineHeight: 1.55, color: "rgba(255,255,255,0.9)" }}>{a}</p>
                    </div>
                    <button className={`copy-btn${copied === `ans-${i}` ? " copied" : ""}`} onClick={() => copyToClipboard(a, `ans-${i}`)}>
                      {copied === `ans-${i}` ? "✓ Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Generated Photos */}
            {(generatedPhotos.length > 0 || generatingPhotos) && (
              <div className="glass" style={{ padding: "24px", marginBottom: 20 }}>
                <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>📸 Your AI-Generated Photos</h3>
                {generatingPhotos ? (
                  <div style={{ textAlign: "center", padding: "40px 20px" }}>
                    <div className="spinner" style={{ marginBottom: 16 }} />
                    <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 15 }}>{photoGenMsg}</p>
                    <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12, marginTop: 8 }}>~30 sec per photo · Uses your face</p>
                  </div>
                ) : (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                      {generatedPhotos.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noopener noreferrer" download style={{ display: "block", borderRadius: 14, overflow: "hidden", border: "2px solid rgba(255,77,141,0.3)" }}>
                          <img src={url} alt={`Generated ${i + 1}`} style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", display: "block" }} />
                        </a>
                      ))}
                    </div>
                    <p style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, marginTop: 12, textAlign: "center" }}>Click any photo to open & save</p>
                  </>
                )}
              </div>
            )}

            {/* Photo Prompts */}
            <div className="glass" style={{ padding: "24px", marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 6 }}>🎨 AI Photo Prompts</h3>
              <p style={{ color: "rgba(255,255,255,0.38)", fontSize: 13, marginBottom: 20 }}>
                {generatedPhotos.length > 0 ? "Or paste these into Midjourney/DALL-E for more variations." : "Generate photos above (needs REPLICATE_API_TOKEN) or paste into Midjourney, DALL-E 3, Adobe Firefly."} Add <code style={{ background: "rgba(255,255,255,0.08)", padding: "1px 6px", borderRadius: 4 }}>--ar 4:5</code> for Midjourney.
              </p>
              {PHOTO_STYLES.map((style, i) => (
                <div key={i} className="prompt-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 22 }}>{style.icon}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{style.label}</div>
                        <div style={{ color: "rgba(255,255,255,0.38)", fontSize: 12 }}>{style.desc}</div>
                      </div>
                    </div>
                    <button className={`copy-btn${copied === `p-${i}` ? " copied" : ""}`} onClick={() => copyToClipboard(results.photo_prompts?.[i] || "", `p-${i}`)}>
                      {copied === `p-${i}` ? "✓ Copied!" : "📋 Copy"}
                    </button>
                  </div>
                  <div style={{ background: "rgba(0,0,0,0.25)", borderRadius: 10, padding: "12px 14px", fontFamily: "monospace", fontSize: 12.5, color: "rgba(255,255,255,0.65)", lineHeight: 1.65 }}>
                    {results.photo_prompts?.[i] || "—"}
                  </div>
                </div>
              ))}
            </div>

            {/* Tips */}
            <div className="glass" style={{ padding: "20px 24px", marginBottom: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>💡 Pro Tips</h3>
              {[
                "Add --ar 4:5 --v 6.1 to Midjourney prompts for perfect dating app portrait ratio",
                "Use 'photorealistic, 85mm portrait lens, soft bokeh' for more realistic results",
                "First photo = most confident, clear face. Second = doing something interesting",
                "Vary backgrounds & outfits across your 6 photos — no two should look the same",
              ].map((tip, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10, fontSize: 13, color: "rgba(255,255,255,0.6)", lineHeight: 1.5 }}>
                  <span style={{ color: "#ff4d8d", flexShrink: 0 }}>→</span> {tip}
                </div>
              ))}
            </div>

            <button className="btn" onClick={reset}>🔄 Start Over</button>
            <div style={{ height: 32 }} />
          </div>
        )}
      </div>
    </div>
  );
}
