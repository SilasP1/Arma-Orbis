import { notFound } from "next/navigation";
import { Workspace } from "@/components/workspace";
import { f20AtlasEntityById } from "@/lib/f20-data";

export function generateStaticParams() {
  return [...f20AtlasEntityById.keys()].map((id) => ({ id }));
}

export default async function RecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!f20AtlasEntityById.has(id)) notFound();
  return <Workspace key={`record-${id}`} initialSection="explore" initialFocusId={id} />;
}
