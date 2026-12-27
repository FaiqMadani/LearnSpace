import { ContentBlock } from '../types/learning';

/**
 * Converts a safe subset of Markdown text authored in the Admin Dashboard
 * into structured ContentBlock[] rendered with React (never innerHTML).
 *
 * Supported syntax:
 * - `## Judul` -> heading
 * - `> Kutipan atau catatan` -> callout
 * - `- Item` / `* Item` -> unordered list
 * - `1. Item` -> ordered list
 * - ``` ... ``` -> code block
 * - Blank line separates paragraphs
 */
export function parseMarkdownToBlocks(raw: string): ContentBlock[] {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const blocks: ContentBlock[] = [];

  let paragraphBuffer: string[] = [];
  let unorderedBuffer: string[] = [];
  let orderedBuffer: string[] = [];
  let quoteBuffer: string[] = [];
  let inCode = false;
  let codeCaption = '';
  let codeBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      const text = paragraphBuffer.join(' ').trim();
      if (text) blocks.push({ type: 'paragraph', text });
      paragraphBuffer = [];
    }
  };

  const flushUnordered = () => {
    if (unorderedBuffer.length > 0) {
      blocks.push({ type: 'list', ordered: false, items: [...unorderedBuffer] });
      unorderedBuffer = [];
    }
  };

  const flushOrdered = () => {
    if (orderedBuffer.length > 0) {
      blocks.push({ type: 'list', ordered: true, items: [...orderedBuffer] });
      orderedBuffer = [];
    }
  };

  const flushQuote = () => {
    if (quoteBuffer.length > 0) {
      const text = quoteBuffer.join(' ').trim();
      if (text) {
        blocks.push({ type: 'callout', title: 'Catatan Penting', text });
      }
      quoteBuffer = [];
    }
  };

  const flushTextBuffers = () => {
    flushParagraph();
    flushUnordered();
    flushOrdered();
    flushQuote();
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      if (!inCode) {
        flushTextBuffers();
        inCode = true;
        codeCaption = trimmed.slice(3).trim();
        codeBuffer = [];
      } else {
        blocks.push({
          type: 'code',
          caption: codeCaption ? `Contoh ${codeCaption}` : undefined,
          code: codeBuffer.join('\n'),
        });
        inCode = false;
        codeCaption = '';
        codeBuffer = [];
      }
      continue;
    }

    if (inCode) {
      codeBuffer.push(line);
      continue;
    }

    if (!trimmed) {
      flushTextBuffers();
      continue;
    }

    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      flushTextBuffers();
      blocks.push({ type: 'heading', text: headingMatch[1].trim() });
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      flushParagraph();
      flushUnordered();
      flushOrdered();
      quoteBuffer.push(quoteMatch[1].trim());
      continue;
    }

    const unorderedMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (unorderedMatch) {
      flushParagraph();
      flushOrdered();
      flushQuote();
      unorderedBuffer.push(unorderedMatch[1].trim());
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      flushUnordered();
      flushQuote();
      orderedBuffer.push(orderedMatch[1].trim());
      continue;
    }

    flushUnordered();
    flushOrdered();
    flushQuote();
    paragraphBuffer.push(trimmed);
  }

  if (inCode && codeBuffer.length > 0) {
    blocks.push({
      type: 'code',
      caption: codeCaption ? `Contoh ${codeCaption}` : undefined,
      code: codeBuffer.join('\n'),
    });
  }
  flushTextBuffers();

  if (blocks.length === 0 && raw.trim()) {
    blocks.push({ type: 'paragraph', text: raw.trim() });
  }

  return blocks;
}

export function blocksToMarkdown(blocks: ContentBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'heading':
          return `## ${block.text}`;
        case 'paragraph':
          return block.text;
        case 'list':
          return block.items
            .map((item, idx) => (block.ordered ? `${idx + 1}. ${item}` : `- ${item}`))
            .join('\n');
        case 'callout':
          return `> ${block.title}: ${block.text}`;
        case 'quote':
          return `> “${block.text}”${block.author ? ` — ${block.author}` : ''}`;
        case 'example':
          return `> ${block.label}: ${block.text}`;
        case 'code':
          return `\`\`\`\n${block.code}\n\`\`\``;
      }
    })
    .join('\n\n');
}
