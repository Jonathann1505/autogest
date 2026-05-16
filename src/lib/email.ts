import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface AlertaEmailData {
  to: string;
  userName: string;
  vehiculo: {
    marca: string;
    modelo: string;
    placa: string;
  };
  alerta: {
    tipo: string;
    mensaje: string;
    fechaLimite?: Date | null;
    kmLimite?: number | null;
  };
}

export async function enviarAlertaEmail({ to, userName, vehiculo, alerta }: AlertaEmailData) {
  // Si no hay API key configurada, no enviar (para desarrollo sin configurar)
  if (!process.env.RESEND_API_KEY) {
    console.log("⚠️ RESEND_API_KEY no configurada. Email no enviado.");
    return null;
  }

  const tipoLegible: Record<string, string> = {
    CAMBIO_ACEITE: "🛢️ Cambio de Aceite",
    VENCIMIENTO_SOAT: "📋 Vencimiento de SOAT",
    TECNOMECANICA: "🔧 Tecnomecánica",
    MANTENIMIENTO_PREVENTIVO: "⚙️ Mantenimiento Preventivo",
    REVISION_KILOMETRAJE: "📏 Revisión de Kilometraje",
  };

  const fechaFormateada = alerta.fechaLimite
    ? new Date(alerta.fechaLimite).toLocaleDateString("es-CO", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const kmFormateado = alerta.kmLimite
    ? alerta.kmLimite.toLocaleString("es-CO")
    : null;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f1f5f9;">
      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #059669 0%, #10b981 100%); border-radius: 16px 16px 0 0; padding: 32px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">🚗 AutoGest</h1>
          <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">Sistema de Gestión Vehicular</p>
        </div>

        <!-- Body -->
        <div style="background: white; padding: 32px; border-left: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0;">
          <h2 style="color: #1e293b; margin: 0 0 8px; font-size: 20px;">
            ⚠️ Nueva Alerta de Mantenimiento
          </h2>
          <p style="color: #64748b; margin: 0 0 24px; font-size: 14px;">
            Hola <strong>${userName}</strong>, se ha generado una nueva alerta para tu vehículo.
          </p>

          <!-- Alerta Card -->
          <div style="background: #fef3c7; border: 1px solid #fbbf24; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
            <div style="font-size: 12px; color: #92400e; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px;">
              ${tipoLegible[alerta.tipo] || alerta.tipo}
            </div>
            <p style="color: #78350f; font-size: 16px; font-weight: 600; margin: 0;">
              ${alerta.mensaje}
            </p>
          </div>

          <!-- Vehículo Info -->
          <div style="background: #f8fafc; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
            <div style="font-size: 12px; color: #94a3b8; font-weight: 600; text-transform: uppercase; margin-bottom: 12px;">
              Vehículo
            </div>
            <div style="display: flex; gap: 8px;">
              <div style="flex: 1;">
                <p style="margin: 0; color: #1e293b; font-weight: 600;">${vehiculo.marca} ${vehiculo.modelo}</p>
                <p style="margin: 4px 0 0; color: #64748b; font-size: 14px; font-family: monospace;">${vehiculo.placa}</p>
              </div>
            </div>
          </div>

          <!-- Detalles -->
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            ${fechaFormateada ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 14px;">📅 Fecha Límite</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${fechaFormateada}</td>
            </tr>` : ""}
            ${kmFormateado ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 14px;">🛣️ Kilometraje Límite</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #f1f5f9; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${kmFormateado} km</td>
            </tr>` : ""}
          </table>

          <!-- CTA Button -->
          <div style="text-align: center;">
            <a href="${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/alertas" 
               style="display: inline-block; background: linear-gradient(135deg, #059669 0%, #10b981 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 10px; font-weight: 600; font-size: 14px;">
              Ver Alertas en AutoGest →
            </a>
          </div>
        </div>

        <!-- Footer -->
        <div style="background: #f8fafc; border-radius: 0 0 16px 16px; padding: 20px 32px; border: 1px solid #e2e8f0; border-top: none; text-align: center;">
          <p style="color: #94a3b8; font-size: 12px; margin: 0;">
            Este correo fue generado automáticamente por AutoGest.<br>
            No respondas a este mensaje.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const { data, error } = await resend.emails.send({
      from: "AutoGest <onboarding@resend.dev>",
      to: [to],
      subject: `⚠️ Alerta AutoGest - ${tipoLegible[alerta.tipo] || alerta.tipo} | ${vehiculo.placa}`,
      html: htmlContent,
    });

    if (error) {
      console.error("❌ Error al enviar email:", error);
      return null;
    }

    console.log("✅ Email de alerta enviado:", data?.id);
    return data;
  } catch (error) {
    console.error("❌ Error inesperado al enviar email:", error);
    return null;
  }
}
