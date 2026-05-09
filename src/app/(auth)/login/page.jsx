"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form);
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-sand-50 via-sand-100 to-sand-200 px-6 py-16">
      <div className="pointer-events-none absolute -left-24 top-16 h-56 w-56 rounded-full bg-ember-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-12 right-6 h-72 w-72 rounded-full bg-jade-500/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg rounded-[32px] border border-sand-200 bg-white/90 p-10 shadow-card backdrop-blur"
      >
        <p className="text-xs uppercase tracking-[0.4em] text-sand-500">
          Zasha Collections
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-ink-900">
          CMS Secure Access
        </h1>
        <p className="mt-2 text-sm text-sand-600">
          Enter your admin credentials to manage luxury inventory.
        </p>

        <form className="mt-8 space-y-5" onSubmit={onSubmit}>
          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="admin@zasha.com"
            value={form.email}
            onChange={onChange}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={onChange}
            required
          />

          {error ? (
            <p className="rounded-2xl bg-ember-500/10 px-4 py-3 text-xs text-ember-600">
              {error}
            </p>
          ) : null}

          <Button className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
            <ArrowRight size={16} />
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
