import { notFound } from "next/navigation";
import { getLab, labs, neighbours } from "@/content";
import { LabView } from "@/components/LabView";

export function generateStaticParams() {
  return labs.map((l) => ({ slug: l.slug }));
}

export default async function LabPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lab = getLab(slug);
  if (!lab) notFound();
  const { prev, next } = neighbours(slug);
  return <LabView lab={lab} prev={prev} next={next} />;
}
