"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { roleLabel, useAdminAccess, type AdminRole } from "@/lib/admin-access";
import { isDemoMode } from "@/lib/demo";
import { supabase } from "@/lib/supabase/client";
import { sendTeamInvite } from "@/lib/team-invite";
import { formatDateEs } from "@/lib/types";

type Member = {
  id: string;
  email: string;
  name: string | null;
  role: AdminRole;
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
    role: "superadmin",
    user_id: "demo-admin",
    created_at: "2026-12-21T22:02:13Z",
    last_sign_in_at: "2026-12-28T23:34:01Z",
    accepted: true,
  },
  {
    id: "demo-admin-2",
    email: "paola.araque@vivoentretenimiento.co",
    name: "Paola Araque",
    role: "editor",
    user_id: null,
    created_at: "2026-12-28T18:00:00Z",
    last_sign_in_at: null,
    accepted: false,
  },
  {
    id: "demo-admin-3",
    email: "consulta@vivoentretenimiento.co",
    name: "Consulta",
    role: "lectura",
    user_id: "demo-reader",
    created_at: "2026-12-28T19:00:00Z",
    last_sign_in_at: "2026-12-28T20:10:00Z",
    accepted: true,
  },
];

const ROLES: AdminRole[] = ["superadmin", "editor", "lectura"];

export function TeamAdmin() {
  const { isSuperadmin } = useAdminAccess();
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<AdminRole>("editor");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    if (isDemoMode()) {
      setMembers(DEMO_MEMBERS);
      setLoading(false);
      return;
    }
    const { data, error: listError } = await supabase.rpc("list_team_members");
    if (listError) {
      setError(listError.message);
      setLoading(false);
      return;
    }
    setMembers((data ?? []) as Member[]);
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
  }, []);

  async function createUser() {
    setSaving(true);
    setError("");
    setMessage("");
    const normalized = email.trim().toLowerCase();
    if (isDemoMode()) {
      setMessage("Usuario de demostración. En el sitio real se enviará un correo para crear la contraseña.");
      setSaving(false);
      return;
    }
    const { error: insertError } = await supabase.from("admins").insert({
      email: normalized,
      name: name.trim() || null,
      role,
    });
    if (insertError) {
      setError(insertError.code === "23505" ? "Ese correo ya forma parte del equipo." : insertError.message);
      setSaving(false);
      return;
    }
    const invite = await sendTeamInvite(normalized);
    if (!invite.ok) {
      setError(`El usuario quedó creado, pero no se pudo enviar el correo: ${invite.error}`);
    } else {
      setMessage("Usuario creado. Le enviamos un correo con un enlace para crear su contraseña.");
    }
    setEmail("");
    setName("");
    setRole("editor");
    setSaving(false);
    await load();
  }

  async function resendInvite(member: Member) {
    setError("");
    setMessage("");
    if (isDemoMode()) {
      setMessage("Invitación de demostración reenviada.");
      return;
    }
    const invite = await sendTeamInvite(member.email);
    if (!invite.ok) setError(invite.error || "No se pudo reenviar la invitación.");
    else setMessage(`Reenviamos el correo a ${member.email}.`);
  }

  async function changeRole(member: Member, nextRole: AdminRole) {
    setError("");
    setMessage("");
    if (isDemoMode()) {
      setMembers(members.map((item) => (item.id === member.id ? { ...item, role: nextRole } : item)));
      return;
    }
    const { error: updateError } = await supabase.from("admins").update({ role: nextRole }).eq("id", member.id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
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
    const { error: deleteError } = await supabase.from("admins").delete().eq("id", member.id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await load();
  }

  const fieldClass = "w-full border border-input bg-background px-3 py-2 text-sm text-foreground";
  if (!isSuperadmin) return <p className="text-sm text-muted-foreground">Solo un superadmin puede gestionar el equipo.</p>;
  if (loading) return <p className="text-sm text-muted-foreground">Cargando equipo...</p>;

  return (
    <div className="space-y-8">
      <section className="border border-border bg-stage p-6">
        <h2 className="font-display text-3xl">Crear usuario</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Crea la cuenta del colaborador. Recibirá un correo con un enlace para elegir su contraseña.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <label className="text-sm">
            Nombre
            <input className={`${fieldClass} mt-1`} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="text-sm">
            Correo
            <input className={`${fieldClass} mt-1`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="text-sm">
            Rol
            <select className={`${fieldClass} mt-1`} value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
              {ROLES.map((item) => (
                <option key={item} value={item}>{roleLabel(item)}</option>
              ))}
            </select>
          </label>
        </div>
        <Button className="mt-4" variant="lux" disabled={saving || !email} onClick={() => void createUser()}>
          {saving ? "Creando..." : "Crear usuario"}
        </Button>
        {message ? <p className="mt-3 text-sm text-success">{message}</p> : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </section>

      <section className="overflow-x-auto border border-border">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-stage text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-normal">Nombre</th>
              <th className="px-4 py-3 font-normal">Correo</th>
              <th className="px-4 py-3 font-normal">Rol</th>
              <th className="px-4 py-3 font-normal">Estado</th>
              <th className="px-4 py-3 font-normal">Último ingreso</th>
              <th className="px-4 py-3 font-normal"></th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id} className="border-t border-border">
                <td className="px-4 py-3">{member.name || "—"}</td>
                <td className="px-4 py-3">{member.email}</td>
                <td className="px-4 py-3">
                  <select
                    className="border border-input bg-background px-2 py-1 text-sm"
                    value={member.role}
                    onChange={(e) => void changeRole(member, e.target.value as AdminRole)}
                  >
                    {ROLES.map((item) => (
                      <option key={item} value={item}>{roleLabel(item)}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">{member.accepted ? "Activo" : "Pendiente"}</td>
                <td className="px-4 py-3">{member.last_sign_in_at ? formatDateEs(member.last_sign_in_at) : "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col items-start gap-2">
                    {!member.accepted ? (
                      <button type="button" className="text-xs uppercase tracking-[0.16em] text-gold" onClick={() => void resendInvite(member)}>
                        Reenviar invitación
                      </button>
                    ) : null}
                    <button type="button" className="text-xs uppercase tracking-[0.16em] text-destructive" onClick={() => void removeMember(member)}>
                      Quitar acceso
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
