'use client';

import { useEffect, useState } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { createSupabaseBrowser } from '@/lib/supabase-browser';

export default function HtmlEditor({
  initialHtml,
  onChange,
}: {
  initialHtml?: string;
  onChange: (html: string) => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="html-editor-loading">Loading editor…</div>;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const uploadImage = async (blobInfo: any): Promise<string> => {
    const file = blobInfo.blob() as File;
    const supabase = createSupabaseBrowser();
    const safeName = (blobInfo.filename() || 'image.png').replace(/[^a-zA-Z0-9.\-_]/g, '-');
    const path = `posts/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage
      .from('post-images')
      .upload(path, file, { cacheControl: '3600' });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('post-images').getPublicUrl(path);
    return data.publicUrl;
  };

  return (
    <Editor
      tinymceScriptSrc="/tinymce/tinymce.min.js"
      init={{
        menubar: false,
        branding: false,
        promotion: false,
        plugins:
          'lists link image table code autolink wordcount autoresize charmap searchreplace visualblocks fullscreen preview media anchor accordion advlist emoticons',
        min_height: 850,
        max_height: 2200,
        toolbar:
          'undo redo | blocks fontsize | bold italic underline strikethrough superscript subscript | forecolor hilitecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image table hr accordion | ctaButton | emoticons charmap | searchreplace | removeformat code | fullscreen',
        block_formats: 'Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4',
        fontsize_formats: '10pt 12pt 14pt 16pt 18pt 20pt 24pt 28pt 32pt 36pt',
        link_default_target: '_blank',
        link_rel_list: [
          { title: 'Dofollow', value: '' },
          { title: 'Nofollow', value: 'nofollow' },
        ],
        images_upload_handler: uploadImage,
        automatic_uploads: true,
        toolbar_sticky: true,
        toolbar_sticky_offset: 52,
        // Custom "CTA Button" toolbar item — inserts a styled affiliate button.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setup: (editor: any) => {
          editor.ui.registry.addButton('ctaButton', {
            text: 'CTA Button',
            tooltip: 'Insert a CTA button (affiliate link)',
            onAction: () => {
              const url = window.prompt('Button URL (affiliate link):', 'https://');
              if (!url) return;
              const text = window.prompt('Button text:', 'Sign Up');
              if (text === null) return;
              editor.insertContent(
                `<a class="bd-cta-btn" href="${url.trim()}" target="_blank" rel="sponsored noopener">${text}</a>`,
              );
            },
          });
        },
        // Strip <h1> from pasted content (the page title is the only h1).
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        paste_preprocess: (_editor: any, args: any) => {
          args.content = (args.content || '')
            .replace(/<h1\b/gi, '<h2')
            .replace(/<\/h1>/gi, '</h2>');
        },
        content_style: `
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.7; }
          a.bd-cta-btn {
            display: inline-block; background: #2563eb; color: #ffffff !important;
            padding: 10px 22px; border-radius: 8px; text-decoration: none !important;
            font-weight: 600; margin: 6px 0;
          }
          a.bd-cta-btn:hover { background: #1d4ed8; }
        `,
      }}
      initialValue={initialHtml ?? ''}
      onEditorChange={(content) => onChange(content)}
    />
  );
}
