import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { reference?: string };
}) {
  const reference = searchParams?.reference;

  return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-4 text-center">
      {!reference ? (
        <>
          <XCircle className="h-16 w-16 text-red-500" />
          <h1 className="text-2xl font-bold">Payment Failed</h1>
          <p className="text-muted-foreground">
            Missing payment reference.
          </p>

          <Link href="/cart">
            <Button>Back to Cart</Button>
          </Link>
        </>
      ) : (
        <>
          <CheckCircle className="h-16 w-16 text-green-500" />
          <h1 className="text-2xl font-bold">Payment Successful!</h1>

          <p className="text-muted-foreground">
            Reference: {reference}
          </p>

          <div className="flex gap-3 mt-4">
            <Link href={`/orders/${reference}`}>
              <Button>View Order</Button>
            </Link>

            <Link href="/">
              <Button variant="outline">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}