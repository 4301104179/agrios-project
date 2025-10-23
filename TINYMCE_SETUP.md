# TinyMCE Setup Guide

## API Key Configuration

TinyMCE Editor đã được cấu hình với API key. Để sử dụng trong production, hãy tạo file `.env.local` với nội dung:

```env
VITE_TINYMCE_API_KEY=rrkto608uc7e954ijppdgfq63y9ne0nisqhkgeh7sjv6lgc2
```

## Features

- **WYSIWYG Editor**: Rich text editing với toolbar đầy đủ
- **Image Upload**: Drag & drop, file picker
- **Vietnamese Support**: Giao diện tiếng Việt
- **Responsive**: Tự động điều chỉnh theo container
- **Modern UI**: Clean design với Tailwind CSS

## Usage

```tsx
import TinyMCEEditor from '@/components/TinyMCEEditor';

<TinyMCEEditor
  value={content}
  onChange={(newContent) => setContent(newContent)}
  height={500}
  placeholder="Nhập nội dung bài viết..."
/>
```

## Configuration

Tất cả cấu hình được quản lý trong `src/config/tinymce.ts`:
- API Key
- Plugins
- Toolbar
- Styling
- Language settings
