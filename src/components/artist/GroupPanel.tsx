"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { groupSummary, inviteNotice, type ArtistGroupState, type GroupMembership } from "@/lib/groups";

export function GroupNotice({
  state,
  onRespond,
}: {
  state: ArtistGroupState;
  onRespond: (memberId: string, accept: boolean) => void;
}) {
  if (state.invites.length === 0) return null;
  return (
    <div className="mb-6 space-y-3">
      {state.invites.map((invite) => (
        <div key={invite.member_id} className="border border-primary/50 bg-stage p-4">
          <p className="text-sm">{inviteNotice(invite)}</p>
          <div className="mt-3 flex gap-3">
            <Button variant="lux" onClick={() => onRespond(invite.member_id, true)}>Aceptar</Button>
            <Button variant="luxOutline" onClick={() => onRespond(invite.member_id, false)}>Rechazar</Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function GroupSummary({
  membership,
  selfId,
  memberHref,
  onLeave,
  onTransfer,
  canTransfer = false,
}: {
  membership: GroupMembership | null;
  selfId?: string;
  memberHref?: (artistId: string) => string;
  onLeave?: () => void;
  onTransfer?: (memberId: string) => void;
  canTransfer?: boolean;
}) {
  if (!membership) return null;
  const selfIsLeader = membership.members.some((member) => member.artist_id === selfId && member.is_leader);
  const leader = membership.members.find((member) => member.is_leader);
  return (
    <section className="border border-border bg-stage p-5">
      <p className="text-sm">{groupSummary(membership, selfId)}</p>
      {leader ? <p className="mt-2 text-sm text-muted-foreground">Líder y contacto principal: {leader.name}</p> : null}
      <ul className="mt-3 space-y-2 text-sm">
        {membership.members.map((member) => (
          <li key={member.member_id} className="flex flex-wrap items-center gap-2">
            {member.artist_id && memberHref ? (
              <Link href={memberHref(member.artist_id)} className="underline decoration-primary underline-offset-4">
                {member.name}
              </Link>
            ) : (
              member.name
            )}
            {member.is_leader ? (
              <span className="border border-primary px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-primary">Líder</span>
            ) : null}
            {member.status === "pending" ? <span className="text-muted-foreground">pendiente</span> : null}
            {onTransfer && (canTransfer || selfIsLeader) && member.status === "accepted" && !member.is_leader ? (
              <button type="button" className="text-xs uppercase tracking-[0.12em] text-primary" onClick={() => onTransfer(member.member_id)}>
                Hacer líder
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {onLeave ? (
        <Button className="mt-4" variant="luxOutline" onClick={onLeave}>
          {membership.type === "pareja" ? "Salir de la pareja" : "Salir del grupo"}
        </Button>
      ) : null}
    </section>
  );
}
