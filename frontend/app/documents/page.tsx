import { KnowledgeFiles } from "@/components/knowledge-files";

export default function DocumentsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Documents</h1>
        <p className="text-sm text-slate-600">
          Upload and manage reference files for your workspace.
        </p>
      </div>
      <KnowledgeFiles />
    </div>
  );
}
