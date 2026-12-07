import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/email-health")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async () => {
        const hasBrevoKey = Boolean(process.env["BREVO_API_KEY"]?.trim());
        const hasPaymentSecret = Boolean(process.env["TICKET_PAYMENT_SECRET"]?.trim());
        return new Response(
          JSON.stringify({
            ok: hasBrevoKey && hasPaymentSecret,
            hasBrevoKey,
            hasPaymentSecret,
            qrEndpoint: true,
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store",
            },
          },
        );
      },
    },
  },
});
