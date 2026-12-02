"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Field, Input, Select } from "./ui";

async function post(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

export function LoginForm({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
          const data = await post("/api/auth/login", { ...form, adminOnly: admin });
          router.push(data.redirect || "/dashboard");
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Sign in failed.");
          setLoading(false);
        }
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="Email address" htmlFor="email" required>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          placeholder="admin@yourschool.edu"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </Field>
      <Field label="Password" htmlFor="password" required>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Your password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
      </Field>
      <div className="flex items-center justify-between text-[13px]">
        <Link href={admin ? "/admin/login" : "/forgot"} className="font-medium text-royal-700 hover:text-royal-800">
          Forgot password?
        </Link>
        {admin ? null : (
          <Link href="/register" className="text-slate-500 hover:text-slate-700">
            Need an account?
          </Link>
        )}
      </div>
      <Button type="submit" className="w-full" loading={loading}>
        {admin ? "Sign in to admin panel" : "Sign in to dashboard"}
      </Button>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    schoolName: "",
    fullName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (form.password !== form.confirm) {
          setError("Passwords do not match.");
          return;
        }
        setLoading(true);
        setError(null);
        try {
          const data = await post("/api/auth/register", form);
          router.push(data.redirect || "/dashboard");
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Registration failed.");
          setLoading(false);
        }
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Field label="School name" htmlFor="schoolName" required>
        <Input id="schoolName" required placeholder="Greenwood International School" value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your full name" htmlFor="fullName">
          <Input id="fullName" placeholder="Registrar or principal" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        </Field>
        <Field label="School phone" htmlFor="phone">
          <Input id="phone" placeholder="+91 80 4123 8890" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </Field>
      </div>
      <Field label="School email address" htmlFor="email" required hint="This becomes your sign-in email.">
        <Input id="email" type="email" required autoComplete="email" placeholder="office@yourschool.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="School address" htmlFor="address">
        <Input id="address" placeholder="Street, city, postal code" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password" htmlFor="password" required hint="At least 8 characters.">
          <Input id="password" type="password" required autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <Field label="Confirm password" htmlFor="confirm" required>
          <Input id="confirm" type="password" required autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        </Field>
      </div>
      <Button type="submit" className="w-full" loading={loading}>Create school account</Button>
      <p className="text-center text-[12px] text-slate-500">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-royal-700 hover:text-royal-800">Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);
        try {
          const data = await post("/api/auth/password/forgot", { email });
          setMessage(
            data.emailSent
              ? "A password reset link has been emailed to you. It expires in 60 minutes."
              : "Reset request received. Email delivery is not configured on this installation, so please contact your platform administrator to receive a reset link.",
          );
        } catch (err) {
          setError(err instanceof Error ? err.message : "Request failed.");
        } finally {
          setLoading(false);
        }
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
      <Field label="School email address" htmlFor="email" required>
        <Input id="email" type="email" required placeholder="office@yourschool.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>Send reset link</Button>
      <p className="text-center text-[12px] text-slate-500">
        <Link href="/login" className="font-medium text-royal-700 hover:text-royal-800">Back to sign in</Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (password !== confirm) {
          setError("Passwords do not match.");
          return;
        }
        setLoading(true);
        setError(null);
        try {
          await post("/api/auth/password/reset", { token, password });
          setMessage("Password updated. You can now sign in with your new password.");
          setTimeout(() => router.push("/login"), 1200);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Reset failed.");
        } finally {
          setLoading(false);
        }
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
      <Field label="New password" htmlFor="password" required hint="At least 8 characters.">
        <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm" required>
        <Input id="confirm" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>Update password</Button>
    </form>
  );
}

export function AdminSetupForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "", setupToken: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        setLoading(true);
        setError(null);
        try {
          const data = await post("/api/auth/admin-setup", form);
          router.push(data.redirect || "/admin");
          router.refresh();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Setup failed.");
          setLoading(false);
        }
      }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}
      <Alert tone="info" title="First-time setup">
        No administrator exists yet. Enter the setup token configured in your environment
        (<code className="rounded bg-white/60 px-1">ADMIN_SETUP_TOKEN</code>) to create the platform account.
      </Alert>
      <Field label="Administrator email" htmlFor="admin-email" required>
        <Input id="admin-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="Password" htmlFor="admin-password" required hint="At least 10 characters.">
        <Input id="admin-password" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </Field>
      <Field label="Setup token" htmlFor="setup-token" required>
        <Input id="setup-token" required value={form.setupToken} onChange={(e) => setForm({ ...form, setupToken: e.target.value })} />
      </Field>
      <Button type="submit" className="w-full" loading={loading}>Create administrator</Button>
    </form>
  );
}

export function ContactForm() {
  const [form, setForm] = useState({ name: "", school: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const subject = encodeURIComponent(`SmartID School enquiry — ${form.school || form.name}`);
        const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.school}\n${form.email}`);
        window.location.href = `mailto:hello@smartidschool.app?subject=${subject}&body=${body}`;
        setSent(true);
      }}
    >
      {sent ? (
        <Alert tone="info">
          Your email client should open with the message ready to send. If it did not open, write to{" "}
          <span className="font-medium">hello@smartidschool.app</span>.
        </Alert>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="c-name" required>
          <Input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label="School" htmlFor="c-school">
          <Input id="c-school" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} />
        </Field>
      </div>
      <Field label="Email address" htmlFor="c-email" required>
        <Input id="c-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label="How can we help?" htmlFor="c-message" required>
        <textarea
          id="c-message"
          required
          rows={5}
          className="input-base"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
        />
      </Field>
      <Button type="submit">Compose message</Button>
    </form>
  );
}
