// Emails a booking request to Jane. No public URL: only the website's booking
// function can reach it, through a service binding. Nothing is stored.
const FROM = { email: "bookings@seamspossiblebyjane.com", name: "Seams Possible website" };

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("Not found", { status: 404 });
    const form = await request.formData();
    const attachments = [];
    for (const file of form.getAll("photo")) {
      attachments.push({ content: await file.arrayBuffer(), filename: file.name, type: file.type, disposition: "attachment" });
    }
    try {
      await env.EMAIL.send({
        from: FROM,
        to: form.get("to"),
        replyTo: form.get("replyTo"),
        subject: form.get("subject"),
        text: form.get("text"),
        attachments,
      });
      return new Response("ok");
    } catch (err) {
      console.error("booking email failed", err.code, err.message);
      return new Response(err.code || "send failed", { status: 502 });
    }
  },
};
