// Receives the "Request a fitting" form and passes it to the mailer Worker.
// The visitor only sees "sent" once the email has been accepted.
const MAX_PHOTOS = 5;
const MAX_BYTES = 15 * 1024 * 1024;
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic", "image/heif": "heif", "application/pdf": "pdf" };

const reply = (status, body) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

function niceDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
  const d = new Date(`${v}T12:00:00Z`);
  return isNaN(d) ? "" : d.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return reply(403, { error: "origin" });

  let f;
  try { f = await request.formData(); } catch { return reply(400, { error: "form" }); }
  if (f.get("company")) return reply(200, { ok: true }); // hidden field: only bots fill it in

  const line = (k, max = 200) => String(f.get(k) || "").replace(/\s+/g, " ").trim().slice(0, max);
  const name = line("name", 100), phone = line("phone", 40), email = line("email", 200);
  const garment = line("garment", 100), needed = niceDate(line("needed"));
  if (!name || !phone || !garment || !needed || !/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(email)) return reply(400, { error: "missing" });

  const photos = f.getAll("photos").filter((p) => p && typeof p === "object" && p.size);
  if (photos.length > MAX_PHOTOS || photos.some((p) => !TYPES[p.type])) return reply(400, { error: "photos" });
  if (photos.reduce((n, p) => n + p.size, 0) > MAX_BYTES) return reply(413, { error: "size" });

  const notes = String(f.get("notes") || "").trim().slice(0, 4000);
  const out = new FormData();
  out.set("to", env.TO_ADDRESS);
  out.set("replyTo", email);
  out.set("subject", `Fitting request: ${name}, ${garment}`);
  out.set("text", [
    `Name: ${name}`, `Phone: ${phone}`, `Email: ${email}`,
    `Best way to reach them: ${line("contact") || "Not given"}`,
    `Garment: ${garment}`,
    `Event date: ${niceDate(line("event")) || "Not given"}`,
    `Needed by: ${needed}`,
    `Heard about you from: ${line("referred") || "Not given"}`,
    `Photos attached: ${photos.length}`,
    "", "Notes:", notes || "None", "",
    "Sent from the form on seamspossiblebyjane.com. Hit reply to answer them.",
  ].join("\n"));
  photos.forEach((p, i) => out.append("photo", p, `photo-${i + 1}.${TYPES[p.type]}`));

  try {
    const r = await env.MAILER.fetch("https://mailer/send", { method: "POST", body: out });
    if (r.ok) return reply(200, { ok: true });
    return reply(502, { error: "send", code: (await r.text()).slice(0, 60) });
  } catch {
    return reply(502, { error: "send" });
  }
}
