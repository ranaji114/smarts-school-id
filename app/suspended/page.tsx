import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSession } from "@/lib/auth";
import { LinkButton } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Account suspended" };

export default async function SuspendedPage() {
  const session = await getSession();
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <div className="card-base w-full max-w-md p-8 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert size={22} />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">This account is suspended</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600">
          {session?.school?.name ? `${session.school.name} ` : "Your school account "}
          has been suspended by the platform administrator. Student records, documents and templates remain stored but
          cannot be accessed while the account is suspended.
        </p>
        <p className="mt-3 text-[13px] text-slate-500">
          Contact the platform administrator to reactivate your account, or sign in with a different account.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <LinkButton href="/login" variant="secondary">Sign in with another account</LinkButton>
          <LinkButton href="/contact">Contact support</LinkButton>
        </div>
        <p className="mt-5 text-[12px] text-slate-400">
          <Link href="/" className="hover:text-slate-600">Back to homepage</Link>
        </p>
      </div>
    </div>
  );
}
