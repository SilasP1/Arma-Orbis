import { notFound } from "next/navigation";
import { Workspace } from "@/components/workspace";
import { allDemoEntities } from "@/lib/demo";

export function generateStaticParams() {
  return allDemoEntities.map(({ id }) => ({ id }));
}

export default async function RecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!allDemoEntities.some((entity) => entity.id === id)) notFound();
  return <Workspace key={`record-${id}`} initialSection="explore" initialFocusId={id} profileEntityId={id} />;
}
