import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getWalletAvailability } from "@/lib/wallet.functions";

/** "Ajouter à Apple/Google Wallet" — each button shows only once its credentials are configured. */
export function WalletButtons({ token }: { token: string | null | undefined }) {
  const fetchAvail = useServerFn(getWalletAvailability);
  const { data } = useQuery({ queryKey: ["wallet-availability"], queryFn: () => fetchAvail(), staleTime: 600_000 });
  if (!token || !data || (!data.apple && !data.google)) return null;
  const t = encodeURIComponent(token);
  const cls =
    "press inline-flex h-11 w-full items-center justify-center rounded-xl bg-black px-4 text-sm font-semibold text-white";
  return (
    <div className="grid w-full max-w-[260px] gap-2">
      {data.apple ? <a href={`/api/wallet/apple/${t}`} className={cls}>Ajouter à Apple Wallet</a> : null}
      {data.google ? <a href={`/api/wallet/google/${t}`} className={cls}>Ajouter à Google Wallet</a> : null}
    </div>
  );
}
