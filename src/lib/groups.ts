export type GroupType = "pareja" | "grupo";
export type GroupMemberStatus = "pending" | "accepted" | "rejected";

export type GroupMemberView = {
  member_id: string;
  artist_id: string | null;
  name: string;
  email: string | null;
  status: GroupMemberStatus;
  is_leader?: boolean;
};

export type GroupInvite = {
  member_id: string;
  group_id: string;
  type: GroupType;
  name: string | null;
  from_name: string | null;
  from_artist_id: string | null;
};

export type GroupMembership = {
  group_id: string;
  type: GroupType;
  name: string | null;
  members: GroupMemberView[];
};

export type ArtistGroupState = {
  invites: GroupInvite[];
  membership: GroupMembership | null;
};

export function groupBadge(type: GroupType) {
  return type === "pareja" ? "Pareja" : "Grupo";
}

export function groupSummary(membership: GroupMembership, selfId?: string) {
  const others = membership.members.filter((member) => member.artist_id !== selfId && member.status === "accepted");
  if (membership.type === "pareja") {
    const partner = others[0]?.name || membership.members.find((member) => member.artist_id !== selfId)?.name;
    return partner ? `Pareja de: ${partner}` : "Pareja";
  }
  const names = membership.members
    .filter((member) => member.status === "accepted")
    .map((member) => member.name)
    .join(", ");
  return membership.name ? `Grupo: ${membership.name} (${names})` : `Grupo: ${names}`;
}

export function inviteNotice(invite: GroupInvite) {
  const who = invite.from_name || "Un artista";
  if (invite.type === "pareja") return `${who} te agregó como pareja de baile. ¿Aceptas?`;
  return `${who} te agregó a su grupo${invite.name ? ` ${invite.name}` : ""}. ¿Aceptas?`;
}
