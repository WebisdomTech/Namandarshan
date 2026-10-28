import React from 'react';
import DOMPurify from 'dompurify';

export interface RichTextRendererProps {
    content: string | null | undefined;
    className?: string;
}

// Strictly allowed tags produced by the Admin RichTextEditor.
// H1 is intentionally excluded to preserve storefront heading hierarchy and SEO structure.
const ALLOWED_TAGS = [
    'p',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'h2',
    'h3',
    'h4',
    'ul',
    'ol',
    'li',
    'blockquote',
    'hr',
    'span',
    'a',
    'br',
    'table',
    'thead',
    'tbody',
    'tfoot',
    'tr',
    'th',
    'td',
    'img',
    'div',
];

const ALLOWED_ATTR = [
    'href',
    'target',
    'rel',
    'style',
    'class',
    'src',
    'alt',
    'title',
    'width',
    'height',
    'loading',
    'colspan',
    'rowspan',
    'scope',
    'border',
    'cellpadding',
    'cellspacing',
];

// Pre-configured DOMPurify hook to ensure all links have target="_blank" and rel="noopener noreferrer"
// and to enforce safe URL protocols (http, https, mailto, tel)
if (typeof window !== 'undefined' && DOMPurify.isSupported) {
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
        if (node.tagName === 'A') {
            const href = node.getAttribute('href');
            if (href) {
                const lower = href.trim().toLowerCase();
                // Reject dangerous protocols
                if (
                    lower.startsWith('javascript:') ||
                    lower.startsWith('vbscript:') ||
                    lower.startsWith('data:') ||
                    lower.startsWith('file:')
                ) {
                    node.removeAttribute('href');
                } else if (/^(https?:)?\/\//.test(href)) {
                    node.setAttribute('target', '_blank');
                    node.setAttribute('rel', 'noopener noreferrer');
                }
            }
        }
    });
}

/**
 * Checks if a string actually contains HTML tags.
 */
const containsHtml = (str: string): boolean => {
    return /<[a-z][\s\S]*>/i.test(str);
};

/**
 * Reusable DISPLAY-ONLY component for rendering rich text safely across the customer frontend.
 * - Sanitizes database/Admin-provided HTML using DOMPurify
 * - Preserves plain-text backward compatibility (whitespace-pre-line)
 * - Restricts HTML tags strictly to approved formatting tags (no H1, no script, no iframe, no on* handlers)
 * - Safe for styling and responsive layouts
 */
export const RichTextRenderer: React.FC<RichTextRendererProps> = ({ content, className = '' }) => {
    if (!content || !content.trim()) {
        return null;
    }

    const trimmed = content.trim();

    // Check if content is empty editor HTML like <p></p> or <p><br></p>
    const textOnly = trimmed.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
    if (textOnly.length === 0 && !trimmed.includes('<hr')) {
        return null;
    }

    // Plain text backward compatibility: if no HTML tags are present, render as plain text
    if (!containsHtml(trimmed)) {
        return (
            <div className={`whitespace-pre-line ${className}`}>
                {trimmed}
            </div>
        );
    }

    // Sanitize HTML with strict DOMPurify configuration
    let sanitized = trimmed;
    if (typeof window !== 'undefined' && DOMPurify.isSupported) {
        sanitized = DOMPurify.sanitize(trimmed, {
            ALLOWED_TAGS,
            ALLOWED_ATTR,
            ADD_ATTR: ['target', 'rel'],
            ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
            FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'input', 'style', 'h1'],
            FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
            ALLOW_DATA_ATTR: false,
        });
    }

    return (
        <div
            className={`prose prose-stone max-w-none text-inherit leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0 [&_a]:text-orange-600 [&_a]:underline [&_a]:underline-offset-2 [&_a]:font-medium [&_a:hover]:text-orange-700 [&_a]:cursor-pointer [&_a]:transition-colors [&_a]:break-words [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_li]:mb-1 [&_blockquote]:border-l-4 [&_blockquote]:border-orange-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-3 [&_hr]:my-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mb-3 [&_h2]:mt-4 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:mb-2 [&_h3]:mt-3 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:mb-2 [&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-100 [&_th]:p-3 [&_th]:text-left [&_th]:font-semibold [&_td]:border [&_td]:border-slate-200 [&_td]:p-3 [&_tr:nth-child(even)_td]:bg-slate-50/50 ${className}`}
            dangerouslySetInnerHTML={{ __html: sanitized }}
        />
    );
};

export default RichTextRenderer;
