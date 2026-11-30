import type { ReactNode } from "react";

function inline(value: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  return value.split(pattern).filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noreferrer" className="font-bold text-violet-800 underline">{link[1]}</a>;
    return part;
  });
}
export function RichText({ value }: { value: string }) {
  const blocks = value.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  return <div className="space-y-5 text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
    {blocks.map((block, index) => {
      if (block.startsWith("### ")) return <h4 key={index} className="text-xl font-black text-violet-950">{inline(block.slice(4))}</h4>;
      if (block.startsWith("## ")) return <h3 key={index} className="text-2xl font-black text-violet-950">{inline(block.slice(3))}</h3>;
      if (block.startsWith("> ")) return <blockquote key={index} className="border-l-4 border-violet-300 pl-5 italic">{inline(block.slice(2))}</blockquote>;
      const lines = block.split("\n");
      if (lines.every((line) => /^[-*] /.test(line))) return <ul key={index} className="list-disc space-y-2 pl-6">{lines.map((line) => <li key={line}>{inline(line.slice(2))}</li>)}</ul>;
      return <p key={index}>{inline(block.replace(/\n/g, " "))}</p>;
    })}
  </div>;
}

