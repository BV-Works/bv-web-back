import { sendEmail } from '../services/mail.service.js';
import { env } from '../config/env.js';
import { successResponse } from '../utils/apiResponse.js';
import { verifyTurnstileToken } from '../services/turnstile.service.js';

// --------------------------------------
// CONTACT FORM
// POST /contact
// --------------------------------------

const CONTACT_REASONS = {
  music: 'Música y producción sonora',
  design: 'Diseño gráfico e identidad visual',
  web: 'Diseño y desarrollo web',
  audiovisual: 'Producción audiovisual',
  collaboration: 'Propuesta profesional o colaboración',
  other: 'Otra consulta',
};

// Escape visitor-controlled values before inserting them into HTML.
const escapeHtml = (value) => {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
};

export const submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message, website, turnstileToken } = req.body;

    // HONEYPOT
    // If filled, silently discard the submission.
    // Return the same success response as a legitimate submission.
    if (website?.trim()) {
      return res.json(successResponse(null, 'Message sent successfully'));
    }

    await verifyTurnstileToken({
      token: turnstileToken,
      remoteIp: req.ip,
    });

    const contactReason = CONTACT_REASONS[subject] || 'Sin especificar';

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeReason = escapeHtml(contactReason);
    const safeMessage = escapeHtml(message);

    const emailSubject = `Nuevo mensaje web — ${contactReason}`;

    const text = [
      'Nuevo mensaje recibido desde el formulario de contacto de BajoVigilancia.',
      '',
      `Nombre: ${name}`,
      `Email: ${email}`,
      `Motivo: ${contactReason}`,
      '',
      'Mensaje:',
      message,
    ].join('\n');

    const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
        <h2>Nuevo mensaje desde la web de BajoVigilancia</h2>

        <p><strong>Nombre:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Motivo:</strong> ${safeReason}</p>

        <hr style="border: 0; border-top: 1px solid #ddd; margin: 24px 0;" />

        <h3>Mensaje</h3>
        <div style="white-space: pre-wrap;">${safeMessage}</div>
      </div>
    `;

    await sendEmail({
      to: env.contactEmail,
      subject: emailSubject,
      html,
      text,
      replyTo: email,
    });

    return res.json(successResponse(null, 'Message sent successfully'));
  } catch (err) {
    next(err);
  }
};
