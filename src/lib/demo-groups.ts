import { DEMO_ARTISTS } from "@/lib/demo";
import type { ArtistGroupState, GroupMembership, GroupType } from "@/lib/groups";

type DemoMember = {
  member_id: string;
  group_id: string;
  artist_id: string | null;
  email: string | null;
  status: "pending" | "accepted" | "rejected";
  role: "owner" | "member";
};

type DemoGroup = {
  id: string;
  type: GroupType;
  name: string | null;
  created_by: string;
};

let groups: DemoGroup[] = [
  { id: "demo-group-1", type: "pareja", name: null, created_by: "demo-artist-1" },
];

let members: DemoMember[] = [
  { member_id: "demo-member-1", group_id: "demo-group-1", artist_id: "demo-artist-1", email: "lucia.mora@example.com", status: "accepted", role: "owner" },
  { member_id: "demo-member-2", group_id: "demo-group-1", artist_id: "demo-artist-2", email: "marco.silva@example.com", status: "accepted", role: "member" },
];

function artistName(artistId: string | null, email: string | null) {
  const artist = DEMO_ARTISTS.find((item) => item.id === artistId);
  if (!artist) return email || "Artista";
  return [artist.first_name, artist.last_name].filter(Boolean).join(" ") || artist.full_name || artist.artistic_name || artist.email || "Artista";
}

function membershipFor(artistId: string): GroupMembership | null {
  const mine = members.find((member) => member.artist_id === artistId && member.status === "accepted");
  if (!mine) return null;
  const group = groups.find((item) => item.id === mine.group_id);
  if (!group) return null;
  return {
    group_id: group.id,
    type: group.type,
    name: group.name,
    members: members
      .filter((member) => member.group_id === group.id && member.status !== "rejected")
      .map((member) => ({
        member_id: member.member_id,
        artist_id: member.artist_id,
        name: artistName(member.artist_id, member.email),
        email: member.email,
        status: member.status,
      })),
  };
}

export function demoGroupState(artistId: string, email: string | null): ArtistGroupState {
  return {
    invites: members
      .filter((member) => member.status === "pending" && member.role !== "owner" && (member.artist_id === artistId || member.email === email))
      .map((member) => {
        const group = groups.find((item) => item.id === member.group_id);
        return {
          member_id: member.member_id,
          group_id: member.group_id,
          type: group?.type ?? "grupo",
          name: group?.name ?? null,
          from_name: artistName(group?.created_by ?? null, null),
          from_artist_id: group?.created_by ?? null,
        };
      }),
    membership: membershipFor(artistId),
  };
}

export function demoAdminGroup(artistId: string) {
  return membershipFor(artistId);
}

export function demoAcceptedGroupTypes() {
  const map = new Map<string, GroupType>();
  for (const member of members) {
    if (member.status !== "accepted" || !member.artist_id) continue;
    const group = groups.find((item) => item.id === member.group_id);
    if (group) map.set(member.artist_id, group.type);
  }
  return map;
}

export function demoRequestGroup(artistId: string, email: string | null, type: GroupType, emails: string[], name: string) {
  if (members.some((member) => member.artist_id === artistId && member.status === "accepted")) {
    throw new Error("Ya perteneces a una pareja o grupo. Sal primero para crear otro vínculo.");
  }
  const id = `demo-group-${Date.now()}`;
  groups = [...groups, { id, type, name: name.trim() || null, created_by: artistId }];
  members = [
    ...members,
    { member_id: `${id}-owner`, group_id: id, artist_id: artistId, email, status: "accepted", role: "owner" },
    ...emails.map((item, index) => {
      const partner = DEMO_ARTISTS.find((artist) => artist.email?.toLowerCase() === item.toLowerCase());
      return {
        member_id: `${id}-${index}`,
        group_id: id,
        artist_id: partner?.id ?? null,
        email: item.toLowerCase(),
        status: "pending" as const,
        role: "member" as const,
      };
    }),
  ];
  return demoGroupState(artistId, email);
}

export function demoRespondInvite(artistId: string, email: string | null, memberId: string, accept: boolean) {
  members = members.map((member) =>
    member.member_id === memberId ? { ...member, artist_id: artistId, email, status: accept ? "accepted" : "rejected" } : member,
  );
  return demoGroupState(artistId, email);
}

export function demoLeaveGroup(artistId: string, email: string | null, groupId: string) {
  members = members.filter((member) => !(member.group_id === groupId && member.artist_id === artistId));
  const accepted = members.filter((member) => member.group_id === groupId && member.status === "accepted");
  if (accepted.length < 2) {
    groups = groups.filter((group) => group.id !== groupId);
    members = members.filter((member) => member.group_id !== groupId);
  }
  return demoGroupState(artistId, email);
}

export function demoLinkArtists(artistIds: string[], type: GroupType, name: string) {
  if (artistIds.some((id) => members.some((member) => member.artist_id === id && member.status === "accepted"))) {
    throw new Error("Uno de los artistas ya pertenece a una pareja o grupo.");
  }
  const id = `demo-group-${Date.now()}`;
  groups = [...groups, { id, type, name: name.trim() || null, created_by: artistIds[0] }];
  members = [
    ...members,
    ...artistIds.map((artistId, index) => ({
      member_id: `${id}-${index}`,
      group_id: id,
      artist_id: artistId,
      email: DEMO_ARTISTS.find((artist) => artist.id === artistId)?.email ?? null,
      status: "accepted" as const,
      role: index === 0 ? ("owner" as const) : ("member" as const),
    })),
  ];
  return membershipFor(artistIds[0]);
}

export function demoRenameGroup(groupId: string, name: string) {
  groups = groups.map((group) => (group.id === groupId ? { ...group, name: name.trim() || null } : group));
}

export function demoUnlinkMember(memberId: string) {
  const target = members.find((member) => member.member_id === memberId);
  if (!target) return;
  members = members.filter((member) => member.member_id !== memberId);
  const accepted = members.filter((member) => member.group_id === target.group_id && member.status === "accepted");
  if (accepted.length < 2) {
    groups = groups.filter((group) => group.id !== target.group_id);
    members = members.filter((member) => member.group_id !== target.group_id);
  }
}
