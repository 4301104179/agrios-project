import React from 'react';
import { Editor } from '@tinymce/tinymce-react';

interface SimpleTinyMCEEditorProps {
  value: string;
  onChange: (content: string) => void;
  height?: number;
  placeholder?: string;
}

export default function SimpleTinyMCEEditor({ 
  value, 
  onChange, 
  height = 400,
  placeholder = "Nhập nội dung bài viết..."
}: SimpleTinyMCEEditorProps) {
  return (
    <div className="border border-gray-200 rounded-md">
      <Editor
        apiKey="rrkto608uc7e954ijppdgfq63y9ne0nisqhkgeh7sjv6lgc2"
        value={value}
        onEditorChange={onChange}
        init={{
          height: height,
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
          placeholder: placeholder,
          branding: false,
          statusbar: true,
          resize: true,
          elementpath: true,
          setup: (editor) => {
            editor.on('init', () => {
              console.log('Simple TinyMCE Editor initialized');
            });
          }
        }}
      />
    </div>
  );
}
