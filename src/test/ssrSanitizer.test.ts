import { describe, it, expect } from 'vitest';
import { sanitizeRichTextSsr, stripHtmlToText } from '../../ssr/html';

describe('SSR HTML Sanitizer (Edge Runtime)', () => {
    it('allows safe formatting tags and safe links', () => {
        const input = '<p>Welcome to <strong>Shri Ram Mandir</strong>. Visit <a href="https://namandarshan.com" target="_blank">our website</a>.</p>';
        const output = sanitizeRichTextSsr(input);
        expect(output).toContain('<p>');
        expect(output).toContain('<strong>Shri Ram Mandir</strong>');
        expect(output).toContain('<a href="https://namandarshan.com" target="_blank" rel="noopener noreferrer">our website</a>');
    });

    it('strips dangerous script and iframe tags', () => {
        const input = '<p>Text</p><script>alert("xss")</script><iframe src="//evil.com"></iframe>';
        const output = sanitizeRichTextSsr(input);
        expect(output).not.toContain('<script');
        expect(output).not.toContain('alert');
        expect(output).not.toContain('<iframe');
        expect(output).toContain('<p>Text</p>');
    });

    it('strips inline event handlers', () => {
        const input = '<p onclick="stealCookies()" onmouseover="hack()">Click me</p>';
        const output = sanitizeRichTextSsr(input);
        expect(output).not.toContain('onclick');
        expect(output).not.toContain('onmouseover');
        expect(output).toContain('<p>Click me</p>');
    });

    it('neutralizes dangerous protocols (javascript, data, vbscript, file)', () => {
        const input = '<a href="javascript:alert(1)">Link 1</a><a href="data:text/html,hack">Link 2</a><a href="vbscript:msgbox">Link 3</a><a href="file:///etc/passwd">Link 4</a>';
        const output = sanitizeRichTextSsr(input);
        expect(output).not.toContain('href="javascript:');
        expect(output).not.toContain('href="data:');
        expect(output).not.toContain('href="vbscript:');
        expect(output).not.toContain('href="file:');
    });

    it('strips H1 tags to protect page heading hierarchy', () => {
        const input = '<h1>Main Title</h1><h2>Sub Title</h2>';
        const output = sanitizeRichTextSsr(input);
        expect(output).not.toContain('<h1');
        expect(output).toContain('<h2>Sub Title</h2>');
    });

    it('preserves tables and table cell structure', () => {
        const input = '<div class="blog-table-wrapper"><table class="blog-table"><thead><tr><th>City</th><th>Muhurat</th></tr></thead><tbody><tr><td>New Delhi</td><td>5:54 PM</td></tr></tbody></table></div>';
        const output = sanitizeRichTextSsr(input);
        expect(output).toContain('<table');
        expect(output).toContain('<thead>');
        expect(output).toContain('<th>City</th>');
        expect(output).toContain('<tbody>');
        expect(output).toContain('<td>New Delhi</td>');
        expect(output).toContain('<td>5:54 PM</td>');
    });

    it('stripHtmlToText safely extracts plain text and handles entities', () => {
        const input = '<p>Shri &amp; Ram &lt;Temple&gt; is <strong>sacred</strong></p>';
        const text = stripHtmlToText(input);
        expect(text).toBe('Shri & Ram <Temple> is sacred');
    });
});
