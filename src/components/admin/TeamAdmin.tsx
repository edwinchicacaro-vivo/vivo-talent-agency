"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import { formatDateEs } from "@/lib/types";

type Member = {
  id: string;
  email: string;
  name: string | null;
  user_id: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  accepted: boolean;
};

const DEMO_MEMBERS: Member[] = [
  {
    id: "demo-admin-1",
    email: "director@vivoentretenimiento.co",
    name: "Dirección",
    user_id: "demo-admin",
    created_at: "2026-12-21T22:02:13Z",
    last_sign_in_at: "2026-12-28T23:34:01Z",
    accepted: true,
  },
  {
    id: "demo-admin-2",
    email: "paola.araque@vivoentretenimiento.co",
    name: "Paola Araque",
    user_id: null,
    created_at: "2026-12-28T18:00:00Z",
    last_sign_in_at: null,
    accepted: false,
  },
];

export function TeamAdmin() {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [serviceRoleConfigured, setServiceRoleConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function authHeader() {
    const { data } = await supabase.auth.getSession();
    return { Authorization: `Bearer ${data.session?.access_token ?? ""}` };
  }

  async function load() {
    if (isDemoMode()) {
      setMembers(DEMO_MEMBERS);
      setServiceRoleConfigured(false);
      setLoading(false);
      return;
    }
    const response = await fetch("/api/admin/team", { headers: await authHeader() });
    const json = (await response.json()) as { members?: Member[]; serviceRoleConfigured?: boolean; error?: string };
    if (!response.ok) {
      setError(json.error || "No se pudo cargar el equipo.");
      setLoading(false);
      return;
    }
    setMembers(json.members ?? []);
    setServiceRoleConfigured(Boolean(json.serviceRoleConfigured));
    setLoading(false);
  }

  useEffect(() => {
    let cancelled = false;
    async function run() {
      await load();
      if (cancelled) return;
    }
    void run();
    return () => {
      cancelled = true;
    };
    // Load the team list once when the tab opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function invite() {
    setSaving(true);
    setError("");
    setMessage("");
    if (isDemoMode()) {
      setMessage("Invitación de demostración. En el sitio real se enviará un correo.");
      setSaving(false);
      return;
    }
    const response = await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ email, name, origin: window.location.origin }),
    });
    const json = (await response.json()) as { message?: string; error?: string };
    if (!response.ok && !json.message) setError(json.error || "No se pudo invitar.");
    else setMessage(json.message || json.error || "");
    setEmail("");
    setName("");
    setSaving(false);
    await load();
  }

  async function removeMember(member: Member) {
    if (!window.confirm(`¿Quitar el acceso de ${member.email}?`)) return;
    setError("");
    setMessage("");
    if (isDemoMode()) {
      setMembers(members.filter((item) => item.id !== member.id));
      return;
    }
    const response = await fetch("/api/admin/team", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ id: member.id }),
    });
    const json = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(json.error || "No se pudo quitar el acceso.");
      return;
    }
    await load();
  }

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";
  if (loading) return <p className="text-sm text-muted-foreground">Cargando equipo...</p>;

  return (
    <div className="space-y-8">
      {serviceRoleConfigured === false ? (
        <p className="border border-primary/40 bg-stage p-4 text-sm">
          Falta `SUPABASE_SERVICE_ROLE_KEY` en Vercel (Preview y Production). Sin esa variable se puede ver el equipo, pero no invitar ni quitar acceso.
        </p>
      ) : null}

      <section className="border border-border bg-stage p-6">
        <h2 className="font-display text-3xl">Invitar colaborador</h2>
        <p className="mt-2 text-sm text-muted-foreground">Todos los miembros del equipo tienen el mismo acceso completo al panel.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            Correo
            <input className={`${fieldClass} mt-1`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="text-sm">
            Nombre (opcional)
            <input className={`${fieldClass} mt-1`} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </div>
        <Button className="mt-4" variant="lux" disabled={saving || !email} onClick={() => void invite()}>
          {saving ? "Invitando..." : "Invitar colaborador"}
        </Button>
        {message ? <p className="mt-3 text-sm text-success">{message}</p> : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </section>

      <section className="overflow-x-auto border border-border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-stage text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-normal">Correo</th>
              <th className="px-4 py-3 font-normal">Nombre</th>
              <th className="px-4 py-3 font-normal">Fecha de alta</th>
              <th className="px-4 py-3 font-normal">Estado</th>
              <th className="px-4 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id} className="border-t border-border">
                <td className="px-4 py-3">{member.email}</td>
                <td className="px-4 py-3">{member.name || "—"}</td>
                <td className="px-4 py-3">{formatDateEs(member.created_at) || "—"}</td>
                <td className="px-4 py-3">{member.accepted ? "Ya ingresó" : "Pendiente de aceptar"}</td>
                <td className="px-4 py-3">
                  <button type="button" className="text-xs uppercase tracking-[0.16em] text-destructive" onClick={() => void removeMember(member)}>
                    Quitar acceso
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
