import type { Metadata } from "next";
import { DocsChapter } from "@/components/DocsChapter";
import { getDocsChapter } from "@/lib/docs";

export const metadata: Metadata = {
  title: "docs · winkpedia",
  description: "handbook for the winkpedia builder record on ink. open a project. read the evidence. no token.",
};

export default function DocsIndexPage() {
  const chapter = getDocsChapter("overview");
  if (!chapter) return null;
  return <DocsChapter chapter={chapter} />;
}
