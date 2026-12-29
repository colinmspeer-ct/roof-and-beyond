// src/mail.js
var SUBJECT = "Reset your Roof & Beyond portal password";
var esc = /* @__PURE__ */ __name((s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), "esc");
function buildResetEmail({ name, resetUrl }) {
  const hi = name ? `Hi ${name.split(/\s+/)[0]},` : "Hi,";
  const text = [
    hi,
    "",
    "Someone (hopefully you) asked to reset the password for your Roof & Beyond staff portal account.",
    "Open this link to choose a new password. It expires in 1 hour and works once:",
    "",
    resetUrl,
    "",
    "If you did not ask for this, you can ignore this email. Your password won't change.",
    "",
    "Roof & Beyond Home Solutions",
    "Pro Tech Brands LLC DBA Roof & Beyond Home Solutions \xB7 PA HIC# PA240642 \xB7 Media, PA."
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f4f7fb;font-family:'Open Sans',Arial,sans-serif;color:#14233d"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fb;padding:24px 12px"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #d5deea;border-radius:14px;overflow:hidden"><tr><td style="background:#021f4d;border-bottom:4px solid #f98527;padding:18px 24px;color:#ffffff;font-family:Montserrat,Arial,sans-serif;font-weight:700;font-size:18px">Roof &amp; Beyond staff portal</td></tr><tr><td style="padding:24px"><p style="margin:0 0 12px">${esc(hi)}</p><p style="margin:0 0 20px">Someone (hopefully you) asked to reset the password for your Roof &amp; Beyond staff portal account. The link expires in 1 hour and works once.</p><p style="margin:0 0 20px"><a href="${esc(resetUrl)}" style="display:inline-block;background:#f98527;color:#ffffff;text-decoration:none;font-family:Montserrat,Arial,sans-serif;font-weight:700;padding:14px 22px;border-radius:12px">Reset your password</a></p><p style="margin:0 0 8px;font-size:13px;color:#4c5d78">Or paste this link into your browser:</p><p style="margin:0 0 20px;font-size:13px;word-break:break-all"><a href="${esc(resetUrl)}" style="color:#021f4d">${esc(resetUrl)}</a></p><p style="margin:0;font-size:13px;color:#4c5d78">If you did not ask for this, ignore this email. Your password won't change.</p></td></tr></table><p style="margin:16px 0 0;font-size:12px;color:#4c5d78">Pro Tech Brands LLC DBA Roof &amp; Beyond Home Solutions \xB7 PA HIC# PA240642 \xB7 Media, PA.</p></td></tr></table></body></html>`;
  return { subject: SUBJECT, text, html };
}
__name(buildResetEmail, "buildResetEmail");
async function sendResetEmail(env, { to, name, resetUrl }) {
  const msg = buildResetEmail({ name, resetUrl });
  try {
    if (env.RESEND_API_KEY && env.MAIL_FROM) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject: msg.subject, html: msg.html, text: msg.text })
      });
      if (!r.ok) console.error("[reset] mail provider error: resend", r.status);
      return r.ok ? "resend" : "error";
    }
    if (env.POSTMARK_TOKEN && env.MAIL_FROM) {
      const r = await fetch("https://api.postmarkapp.com/email", {
        method: "POST",
        headers: { "x-postmark-server-token": env.POSTMARK_TOKEN, accept: "application/json", "content-type": "application/json" },
        body: JSON.stringify({ From: env.MAIL_FROM, To: to, Subject: msg.subject, HtmlBody: msg.html, TextBody: msg.text, MessageStream: "outbound" })
      });
      if (!r.ok) console.error("[reset] mail provider error: postmark", r.status);
      return r.ok ? "postmark" : "error";
    }
    if (env.RESET_OUTBOX && typeof env.RESET_OUTBOX.send === "function") {
      await env.RESET_OUTBOX.send({ ts: (/* @__PURE__ */ new Date()).toISOString(), to, subject: msg.subject, resetUrl, text: msg.text });
      return "outbox";
    }
    return "none";
  } catch (e) {
    console.error("[reset] mail send failed:", e && e.name || "error");
    return "error";
  }
}
__name(sendResetEmail, "sendResetEmail");

