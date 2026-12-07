import { toast } from "sonner";
import { startTicketCheckout } from "./helloasso.functions";

/** Sends the user to the HelloAsso payment page. Returns true when the redirect started. */
export async function payForTicket(
  accessToken: string,
  ticketId: string,
  backPath?: string,
): Promise<boolean> {
  try {
    const { redirectUrl } = await startTicketCheckout({
      data: {
        accessToken,
        ticketId,
        origin: window.location.origin,
        ...(backPath ? { backPath } : {}),
      },
    });
    window.location.href = redirectUrl;
    return true;
  } catch (e) {
    toast.error(e instanceof Error ? e.message : "Paiement indisponible, réessaie.");
    return false;
  }
}
