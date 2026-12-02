"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Camera, CheckCircle2 } from "lucide-react";
import { Alert, Button, Field, Input } from "./ui";
import { PhotoCropper } from "./photo-cropper";
import type { SchoolProfileRow } from "@/lib/types";

export function ProfileForm({
  schoolName,
  profile,
  logoUrl,
}: {
  schoolName: string;
  profile: SchoolProfileRow | null;
  logoUrl: string | null;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: schoolName,
    address: profile?.address ?? "",
    phone: profile?.phone ?? "",
    email: profile?.email ?? "",
    website: profile?.website ?? "",
    principalName: profile?.principal_name ?? "",
    affiliationNo: profile?.affiliation_no ?? "",
    academicSession: profile?.academic_session ?? "",
  });
  const [logo, setLogo] = useState<{ key: string; url: string } | null>(
    profile?.logo_key && logoUrl ? { key: profile.logo_key, url: logoUrl } : null,
  );
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const saveLogo = async (dataUrl: string) => {
    setCropFile(null);
    setUploading(true);
    try {
      const res = await fetch("/api/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "logo", dataUrl }),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Upload failed.");
      setLogo({ key: data.key, url: data.url });
      await fetch("/api/school/logo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoKey: data.key }),
      });
      setMessage({ tone: "success", text: "School logo updated. It is now available to every card design." });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Logo upload failed." });
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/school/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || data.ok === false) throw new Error(data.error || "Could not save the profile.");
      setMessage({ tone: "success", text: "School profile saved. Updated details will appear on new cards." });
      router.refresh();
    } catch (err) {
      setMessage({ tone: "error", text: err instanceof Error ? err.message : "Could not save the profile." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[300px_1fr]">
      {message ? <div className="lg:col-span-2"><Alert tone={message.tone === "success" ? "success" : "error"}>{message.text}</Alert></div> : null}

      <div className="card-base h-fit p-5">
        <p className="text-[13px] font-semibold text-slate-900">School logo</p>
        <div className="mt-3 flex flex-col items-center">
          <div className="grid h-32 w-32 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo.url} alt="School logo" className="h-full w-full object-contain" />
            ) : (
              <Building2 size={32} className="text-slate-300" />
            )}
          </div>
          <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => fileRef.current?.click()} loading={uploading}>
            <Camera size={14} /> {logo ? "Replace logo" : "Upload logo"}
          </Button>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-slate-500">
            PNG, JPG or WEBP. Square logos work best at 512 × 512 px.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setCropFile(file);
              event.target.value = "";
            }}
          />
        </div>
        <div className="mt-5 rounded-lg bg-slate-50 p-3">
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-slate-700">
            <CheckCircle2 size={13} className="text-emerald-600" /> Automatically applied
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
            Your logo and profile details are injected into ID cards and admit cards — no re-upload needed per design.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="card-base p-5">
          <h2 className="text-[13px] font-semibold text-slate-900">School details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="School name" required className="sm:col-span-2">
              <Input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <Field label="School address" className="sm:col-span-2">
              <Input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Street, city, postal code" />
            </Field>
            <Field label="Contact number">
              <Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
            </Field>
            <Field label="Email address">
              <Input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </Field>
            <Field label="Website">
              <Input value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="yourschool.edu" />
            </Field>
            <Field label="Principal name">
              <Input value={form.principalName} onChange={(event) => setForm({ ...form, principalName: event.target.value })} />
            </Field>
            <Field label="School affiliation number">
              <Input value={form.affiliationNo} onChange={(event) => setForm({ ...form, affiliationNo: event.target.value })} />
            </Field>
            <Field label="Academic session">
              <Input value={form.academicSession} onChange={(event) => setForm({ ...form, academicSession: event.target.value })} placeholder="2025-26" />
            </Field>
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={saving}>Save school profile</Button>
        </div>
      </div>

      <PhotoCropper file={cropFile} title="Crop school logo" shape="square" onCancel={() => setCropFile(null)} onSave={saveLogo} />
    </form>
  );
}
