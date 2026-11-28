import { cn } from '@/lib/utils';
import { Fragment, type ReactNode } from 'react';

/**
 * Tiny, safe Markdown-lite renderer for dashboard-written pages: paragraphs, `## headings`,
 * `- lists` and `**bold**`. It builds React elements only (no HTML is ever interpreted),
 * so anything like <script> in the text stays plain text.
 */
type Block = { type: 'h'; text: string } | { type: 'p'; text: string } | { type: 'ul'; items: string[] };

export function parseBlocks(source: string): Block[] {
    const blocks: Block[] = [];
    let para: string[] = [];
    let list: string[] | null = null;

    const flushPara = () => {
        if (para.length) blocks.push({ type: 'p', text: para.join(' ') });
        para = [];
    };
    const flushList = () => {
        if (list?.length) blocks.push({ type: 'ul', items: list });
        list = null;
    };

    for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
        const line = raw.trim();
        const heading = line.match(/^#{1,3}\s+(.+)$/);
        const item = line.match(/^[-*]\s+(.+)$/);

        if (!line) {
            flushPara();
            flushList();
        } else if (heading) {
            flushPara();
            flushList();
            blocks.push({ type: 'h', text: heading[1] });
        } else if (item) {
            flushPara();
            (list ??= []).push(item[1]);
        } else {
            flushList();
            para.push(line);
        }
    }
    flushPara();
    flushList();

    return blocks;
}

function inline(text: string): ReactNode {
    return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>));
}

export default function RichText({ text, className }: { text: string; className?: string }) {
    return (
        <div className={cn('space-y-4 leading-8 text-plum-900/85', className)}>
            {parseBlocks(text).map((b, i) => {
                if (b.type === 'h') {
                    return (
                        <h2 key={i} className="pt-3 font-sans text-xl font-bold text-plum-900">
                            {inline(b.text)}
                        </h2>
                    );
                }
                if (b.type === 'ul') {
                    return (
                        <ul key={i} className="list-disc space-y-1.5 ps-6 marker:text-plum-700">
                            {b.items.map((it, j) => (
                                <li key={j}>{inline(it)}</li>
                            ))}
                        </ul>
                    );
                }
                return <p key={i}>{inline(b.text)}</p>;
            })}
        </div>
    );
}
