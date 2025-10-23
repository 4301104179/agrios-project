import React, { useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';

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
  const editorRef = useRef<any>(null);

  return (
    <div className="border border-gray-200 rounded-md">
      <Editor
        onInit={(evt, editor) => editorRef.current = editor}
        value={value}
        onEditorChange={onChange}
        init={{
          height: height,
          menubar: false,
          plugins: [
            'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
            'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
            'insertdatetime', 'media', 'table', 'help', 'wordcount', 'textcolor',
            'colorpicker', 'textpattern', 'nonbreaking', 'pagebreak', 'save',
            'directionality', 'emoticons', 'template', 'paste', 'importcss'
          ],
          toolbar: 'undo redo | blocks | bold italic underline strikethrough | ' +
            'forecolor backcolor | alignleft aligncenter alignright alignjustify | ' +
            'bullist numlist outdent indent | link image media table | ' +
            'removeformat | help',
          content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, San Francisco, Segoe UI, Roboto, Helvetica Neue, sans-serif; font-size: 14px; line-height: 1.6; }',
          placeholder: placeholder,
          branding: false,
          statusbar: true,
          resize: true,
          elementpath: true,
          contextmenu: 'link image imagetools table spellchecker configurepermanentpen',
          language: 'vi',
          directionality: 'ltr',
          paste_data_images: true,
          automatic_uploads: true,
          file_picker_types: 'image',
          file_picker_callback: function (callback, value, meta) {
            if (meta.filetype === 'image') {
              const input = document.createElement('input');
              input.setAttribute('type', 'file');
              input.setAttribute('accept', 'image/*');
              input.click();
              input.onchange = function () {
                const file = (input as any).files[0];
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
