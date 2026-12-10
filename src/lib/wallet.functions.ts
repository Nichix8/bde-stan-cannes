import { createServerFn } from "@tanstack/react-start";
import { walletAvailability } from "./wallet.server";

/** Which wallet buttons can be shown (each needs its credentials). */
export const getWalletAvailability = createServerFn({ method: "GET" }).handler(async () => walletAvailability());
