import { Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui";
import { ContactForm } from "@/components/auth-forms";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const session = await getSession();
  return (
    <div className="bg-white">
      <SiteHeader signedIn={Boolean(session)} />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:py-20">
        <div>
          <Badge tone="blue" className="mb-4">Contact</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Talk to the SmartID team</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-slate-600">
            Questions about bulk imports, card dimensions, data isolation or using SmartID School across multiple
            campuses? Send a message and we will reply to your school email address.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
              <Mail size={18} className="mt-0.5 text-royal-700" />
              <div>
                <p className="text-[13px] font-semibold text-slate-900">Email</p>
                <p className="mt-0.5 text-[13px] text-slate-600">hello@smartidschool.app</p>
              </div>
            </div>
            <div className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
              <MessageSquare size={18} className="mt-0.5 text-royal-700" />
              <div>
                <p className="text-[13px] font-semibold text-slate-900">Existing schools</p>
                <p className="mt-0.5 text-[13px] text-slate-600">
                  Sign in and use the account settings page to reach platform support with your school context attached.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-4">
              <ShieldCheck size={18} className="mt-0.5 text-royal-700" />
              <div>
                <p className="text-[13px] font-semibold text-slate-900">Data requests</p>
                <p className="mt-0.5 text-[13px] text-slate-600">
                  Schools control their own student records. For deletion or export requests, contact us from the
                  school&apos;s registered email address.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card-base p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">Send a message</h2>
          <p className="mt-1 text-[13px] text-slate-500">
            This form opens your email application with the message prepared.
          </p>
          <div className="mt-5">
            <ContactForm />
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
