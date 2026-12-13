import type { MemberRow } from "@/lib/types";

import Tag, { type TagKind } from "../ui/Tag";

// Engine data colors its bands red, amber, and green. Sample data keeps the
// prototype's colors.
const BAND_KIND: Partial<Record<MemberRow["tags"][number], TagKind>> = {
  Fragile: "exposed",
  Watch: "fragile",
  Healthy: "surveyed",
};

export default function MemberTags({ member }: { member: MemberRow }) {
  return member.tags.map((tag) => (
    <Tag key={tag} label={tag} kind={member.basis ? BAND_KIND[tag] : undefined} />
  ));
}
