import React, { useState } from 'react';
import { Editor } from '@tinymce/tinymce-react';

export default function TinyMCETest() {
  const [content, setContent] = useState('<p>Test TinyMCE Editor</p>');

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">TinyMCE Test</h2>
      <div className="border border-gray-300 rounded">
        <Editor
          apiKey="rrkto608uc7e954ijppdgfq63y9ne0nisqhkgeh7sjv6lgc2"
          value={content}
          onEditorChange={setContent}
          init={{
            height: 300,
            menubar: false,
            plugins: [
              'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
              'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
              'insertdatetime', 'media', 'table', 'help', 'wordcount'
            ],
            toolbar: 'undo redo | blocks | ' +
              'bold italic backcolor | alignleft aligncenter ' +
              'alignright alignjustify | bullist numlist outdent indent | ' +
              'removeformat | help',
            content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, San Francisco, Segoe UI, Roboto, Helvetica Neue, sans-serif; font-size: 14px; }',
            branding: false,
            statusbar: true,
            setup: (editor) => {
              editor.on('init', () => {
                console.log('TinyMCE Test Editor initialized');
              });
            }
          }}
        />
      </div>
      <div className="mt-4">
        <h3 className="font-semibold mb-2">Content Preview:</h3>
        <div 
          className="border p-4 bg-gray-50 rounded"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </div>
  );
}
