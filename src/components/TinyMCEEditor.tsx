import React, { useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { TINYMCE_CONFIG, TINYMCE_API_KEY } from '@/config/tinymce';

interface TinyMCEEditorProps {
  value: string;
  onChange: (content: string) => void;
  height?: number;
  placeholder?: string;
}

export default function TinyMCEEditor({ 
  value, 
  onChange, 
  height = 400,
  placeholder = "Nhập nội dung bài viết..."
}: TinyMCEEditorProps) {
  const editorRef = useRef<unknown>(null);

  return (
    <div className="border border-gray-200 rounded-md">
      <Editor
        apiKey={TINYMCE_API_KEY}
        onInit={(evt, editor) => editorRef.current = editor}
        value={value}
        onEditorChange={onChange}
        init={{
          ...TINYMCE_CONFIG,
          height: height,
          placeholder: placeholder,
          file_picker_callback: function (callback, value, meta) {
            if (meta.filetype === 'image') {
              const input = document.createElement('input');
              input.setAttribute('type', 'file');
              input.setAttribute('accept', 'image/*');
              input.click();
              input.onchange = function () {
                const file = (input as HTMLInputElement).files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = function () {
                    callback(reader.result as string, {
                      alt: file.name
                    });
                  };
                  reader.readAsDataURL(file);
                }
              };
            }
          },
          setup: (editor) => {
            editor.on('init', () => {
              editor.getContainer().style.border = 'none';
              editor.getContainer().style.borderRadius = '6px';
            });
          }
        }}
      />
    </div>
  );
}
