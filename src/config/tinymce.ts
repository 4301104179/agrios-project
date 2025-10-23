// TinyMCE Configuration
export const TINYMCE_API_KEY = import.meta.env.VITE_TINYMCE_API_KEY || 'rrkto608uc7e954ijppdgfq63y9ne0nisqhkgeh7sjv6lgc2';

export const TINYMCE_CONFIG = {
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
  menubar: false,
  promotion: false,
  setup: (editor: any) => {
    editor.on('init', () => {
      console.log('TinyMCE Editor initialized');
    });
  }
};
