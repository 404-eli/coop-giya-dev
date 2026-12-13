import type { Basis } from "@/lib/types";

import Tag, { type TagKind } from "../ui/Tag";

// What a score rests on. It only words the engine's "basis" field.
const BASIS: Record<Basis, { label: string; kind: TagKind }> = {
  "credit + recent survey": { label: "Surveyed", kind: "surveyed" },
  "credit + old survey": { label: "Old survey", kind: "fragile" },
  "credit only": { label: "Credit only", kind: "estimated" },
};

export default function BasisTag({ basis }: { basis: Basis }) {
  return <Tag label={BASIS[basis].label} kind={BASIS[basis].kind} />;
}
