import React, { useRef, useEffect } from 'react';

interface FallbackEditorProps {
  value: string;
  onChange: (content: string) => void;
  height?: number;
  placeholder?: string;
}

export default function FallbackEditor({ 
  value, 
  onChange, 
  height = 400,
  placeholder = "Nhập nội dung bài viết..."
}: FallbackEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);

  // Save cursor position
  const saveCursorPosition = () => {
    if (editorRef.current) {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const preCaretRange = range.cloneRange();
        preCaretRange.selectNodeContents(editorRef.current);
        preCaretRange.setEnd(range.endContainer, range.endOffset);
        return preCaretRange.toString().length;
      }
    }
    return 0;
  };

  // Restore cursor position
  const restoreCursorPosition = (position: number) => {
    if (editorRef.current) {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        let charIndex = 0;
        let nodeStack = [editorRef.current];
        let node, foundStart = false;

        while (!foundStart && (node = nodeStack.pop())) {
          if (node.nodeType === 3) {
            const nextCharIndex = charIndex + node.length;
            if (position >= charIndex && position <= nextCharIndex) {
              range.setStart(node, position - charIndex);
              range.setEnd(node, position - charIndex);
              foundStart = true;
            }
            charIndex = nextCharIndex;
          } else {
            for (let i = node.childNodes.length - 1; i >= 0; i--) {
              nodeStack.push(node.childNodes[i]);
            }
          }
        }
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  };

  // Set initial content
  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value;
    }
  }, []);

  // Only update content if it's different and not during composition
  useEffect(() => {
    if (editorRef.current && !isComposingRef.current) {
      const currentContent = editorRef.current.innerHTML;
      if (currentContent !== value) {
        const cursorPos = saveCursorPosition();
        editorRef.current.innerHTML = value;
        restoreCursorPosition(cursorPos);
      }
    }
  }, [value]);

  return (
    <div className="border border-gray-200 rounded-md">
      <div className="bg-white p-2 border-b border-gray-200">
        <div className="flex items-center space-x-1">
          {/* Undo */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('undo')}
            title="Hoàn tác"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>
          
          {/* Redo */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('redo')}
            title="Làm lại"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10H11a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
            </svg>
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          {/* Paragraph Style Dropdown */}
          <select
            className="px-3 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => {
              const value = e.target.value;
              if (value === 'h1') document.execCommand('formatBlock', false, 'h1');
              else if (value === 'h2') document.execCommand('formatBlock', false, 'h2');
              else if (value === 'h3') document.execCommand('formatBlock', false, 'h3');
              else if (value === 'p') document.execCommand('formatBlock', false, 'p');
            }}
          >
            <option value="p">Đoạn văn</option>
            <option value="h1">Tiêu đề 1</option>
            <option value="h2">Tiêu đề 2</option>
            <option value="h3">Tiêu đề 3</option>
          </select>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          {/* Bold */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded font-bold"
            onClick={() => document.execCommand('bold')}
            title="In đậm"
          >
            B
          </button>
          
          {/* Italic */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded italic"
            onClick={() => document.execCommand('italic')}
            title="In nghiêng"
          >
            I
          </button>
          
          {/* Underline */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded underline"
            onClick={() => {
              if (document.queryCommandSupported('underline')) {
                document.execCommand('underline');
              } else {
                // Fallback for modern browsers
                const selection = window.getSelection();
                if (selection && selection.rangeCount > 0) {
                  const range = selection.getRangeAt(0);
                  const span = document.createElement('span');
                  span.style.textDecoration = 'underline';
                  try {
                    range.surroundContents(span);
                  } catch (e) {
                    // If surroundContents fails, try alternative approach
                    const contents = range.extractContents();
                    span.appendChild(contents);
                    range.insertNode(span);
                  }
                }
              }
            }}
            title="Gạch chân"
          >
            U
          </button>
          
          {/* Text Color Dropdown */}
          <div className="relative group">
            <button
              type="button"
              className="p-2 text-gray-600 hover:bg-gray-100 rounded flex items-center"
              title="Màu chữ"
            >
              <span className="underline">A</span>
              <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {/* Color Dropdown Menu */}
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 min-w-80">
              <div className="p-3 grid grid-cols-8 gap-2">
                {[
                  { name: 'Đen', value: '#000000' },
                  { name: 'Xám đậm', value: '#374151' },
                  { name: 'Xám', value: '#6B7280' },
                  { name: 'Xám nhạt', value: '#9CA3AF' },
                  { name: 'Xám rất nhạt', value: '#D1D5DB' },
                  { name: 'Trắng', value: '#FFFFFF' },
                  { name: 'Đỏ đậm', value: '#DC2626' },
                  { name: 'Đỏ', value: '#EF4444' },
                  { name: 'Đỏ nhạt', value: '#F87171' },
                  { name: 'Cam đậm', value: '#EA580C' },
                  { name: 'Cam', value: '#F97316' },
                  { name: 'Cam nhạt', value: '#FB923C' },
                  { name: 'Vàng đậm', value: '#CA8A04' },
                  { name: 'Vàng', value: '#EAB308' },
                  { name: 'Vàng nhạt', value: '#FDE047' },
                  { name: 'Xanh lá đậm', value: '#16A34A' },
                  { name: 'Xanh lá', value: '#22C55E' },
                  { name: 'Xanh lá nhạt', value: '#4ADE80' },
                  { name: 'Xanh dương đậm', value: '#2563EB' },
                  { name: 'Xanh dương', value: '#3B82F6' },
                  { name: 'Xanh dương nhạt', value: '#60A5FA' },
                  { name: 'Tím đậm', value: '#7C3AED' },
                  { name: 'Tím', value: '#8B5CF6' },
                  { name: 'Tím nhạt', value: '#A78BFA' },
                  { name: 'Hồng đậm', value: '#DB2777' },
                  { name: 'Hồng', value: '#EC4899' },
                  { name: 'Hồng nhạt', value: '#F472B6' },
                  { name: 'Nâu đậm', value: '#92400E' },
                  { name: 'Nâu', value: '#A16207' },
                  { name: 'Nâu nhạt', value: '#D97706' },
                  { name: 'Xanh ngọc', value: '#0891B2' },
                  { name: 'Xanh ngọc nhạt', value: '#22D3EE' }
                ].map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    className="w-8 h-8 rounded border border-gray-300 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                    onClick={() => {
                      if (document.queryCommandSupported('foreColor')) {
                        document.execCommand('foreColor', false, color.value);
                      } else {
                        // Fallback for modern browsers
                        const selection = window.getSelection();
                        if (selection && selection.rangeCount > 0) {
                          const range = selection.getRangeAt(0);
                          const span = document.createElement('span');
                          span.style.color = color.value;
                          try {
                            range.surroundContents(span);
                          } catch (e) {
                            const contents = range.extractContents();
                            span.appendChild(contents);
                            range.insertNode(span);
                          }
                        }
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          
          {/* Background Color Dropdown */}
          <div className="relative group">
            <button
              type="button"
              className="p-2 text-gray-600 hover:bg-gray-100 rounded flex items-center"
              title="Màu nền"
            >
              <span className="bg-yellow-200 px-1 rounded">A</span>
              <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {/* Background Color Dropdown Menu */}
            <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 min-w-80">
              <div className="p-3 grid grid-cols-8 gap-2">
                {[
                  { name: 'Trong suốt', value: 'transparent' },
                  { name: 'Trắng', value: '#FFFFFF' },
                  { name: 'Xám rất nhạt', value: '#F9FAFB' },
                  { name: 'Xám nhạt', value: '#F3F4F6' },
                  { name: 'Xám', value: '#E5E7EB' },
                  { name: 'Đỏ rất nhạt', value: '#FEF2F2' },
                  { name: 'Đỏ nhạt', value: '#FEE2E2' },
                  { name: 'Đỏ', value: '#FECACA' },
                  { name: 'Cam rất nhạt', value: '#FFF7ED' },
                  { name: 'Cam nhạt', value: '#FED7AA' },
                  { name: 'Cam', value: '#FDBA74' },
                  { name: 'Vàng rất nhạt', value: '#FFFBEB' },
                  { name: 'Vàng nhạt', value: '#FEF3C7' },
                  { name: 'Vàng', value: '#FDE047' },
                  { name: 'Xanh lá rất nhạt', value: '#F0FDF4' },
                  { name: 'Xanh lá nhạt', value: '#D1FAE5' },
                  { name: 'Xanh lá', value: '#A7F3D0' },
                  { name: 'Xanh dương rất nhạt', value: '#EFF6FF' },
                  { name: 'Xanh dương nhạt', value: '#DBEAFE' },
                  { name: 'Xanh dương', value: '#BFDBFE' },
                  { name: 'Tím rất nhạt', value: '#FAF5FF' },
                  { name: 'Tím nhạt', value: '#EDE9FE' },
                  { name: 'Tím', value: '#DDD6FE' },
                  { name: 'Hồng rất nhạt', value: '#FDF2F8' },
                  { name: 'Hồng nhạt', value: '#FCE7F3' },
                  { name: 'Hồng', value: '#F9A8D4' },
                  { name: 'Xanh ngọc rất nhạt', value: '#F0FDFA' },
                  { name: 'Xanh ngọc nhạt', value: '#CCFBF1' },
                  { name: 'Xanh ngọc', value: '#5EEAD4' },
                  { name: 'Nâu rất nhạt', value: '#FEF7ED' },
                  { name: 'Nâu nhạt', value: '#FED7AA' },
                  { name: 'Nâu', value: '#F59E0B' }
                ].map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    className="w-8 h-8 rounded border border-gray-300 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                    onClick={() => {
                      if (document.queryCommandSupported('backColor')) {
                        document.execCommand('backColor', false, color.value);
                      } else {
                        // Fallback for modern browsers
                        const selection = window.getSelection();
                        if (selection && selection.rangeCount > 0) {
                          const range = selection.getRangeAt(0);
                          const span = document.createElement('span');
                          span.style.backgroundColor = color.value;
                          try {
                            range.surroundContents(span);
                          } catch (e) {
                            const contents = range.extractContents();
                            span.appendChild(contents);
                            range.insertNode(span);
                          }
                        }
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          {/* Align Left */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('justifyLeft')}
            title="Căn trái"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 3h18v2H3V3zm0 4h12v2H3V7zm0 4h18v2H3v-2zm0 4h12v2H3v-2z"/>
            </svg>
          </button>
          
          {/* Align Center */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('justifyCenter')}
            title="Căn giữa"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 3h18v2H3V3zm0 4h14v2H3V7zm0 4h18v2H3v-2zm0 4h14v2H3v-2z"/>
            </svg>
          </button>
          
          {/* Align Right */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('justifyRight')}
            title="Căn phải"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 3h18v2H3V3zm6 4h12v2H9V7zm-6 4h18v2H3v-2zm6 4h12v2H9v-2z"/>
            </svg>
          </button>
          
          {/* Justify */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('justifyFull')}
            title="Căn đều"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 3h18v2H3V3zm0 4h18v2H3V7zm0 4h18v2H3v-2zm0 4h18v2H3v-2z"/>
            </svg>
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          {/* Bulleted List */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('insertUnorderedList')}
            title="Danh sách có dấu đầu dòng"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 6h2v2H3V6zm0 4h2v2H3v-2zm0 4h2v2H3v-2zm4-8h14v2H7V6zm0 4h14v2H7v-2zm0 4h14v2H7v-2z"/>
            </svg>
          </button>
          
          {/* List Options Dropdown */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            title="Tùy chọn danh sách"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {/* Numbered List */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('insertOrderedList')}
            title="Danh sách có số"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2 6h2v2H2V6zm0 4h2v2H2v-2zm0 4h2v2H2v-2zm4-8h14v2H6V6zm0 4h14v2H6v-2zm0 4h14v2H6v-2z"/>
            </svg>
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          {/* Decrease Indent */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('outdent')}
            title="Giảm thụt lề"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 12h18v2H3v-2zm0-4h18v2H3V8zm0 8h18v2H3v-2z"/>
            </svg>
          </button>
          
          {/* Increase Indent */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            onClick={() => document.execCommand('indent')}
            title="Tăng thụt lề"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 12h18v2H3v-2zm0-4h18v2H3V8zm0 8h18v2H3v-2z"/>
            </svg>
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          {/* More Options */}
          <button
            type="button"
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            title="Thêm tùy chọn"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
            </svg>
          </button>
        </div>
      </div>
      <div
        ref={editorRef}
        contentEditable
        className="p-4 focus:outline-none"
        style={{ minHeight: `${height}px` }}
        onInput={(e) => {
          if (!isComposingRef.current) {
            const target = e.target as HTMLElement;
            onChange(target.innerHTML);
          }
        }}
        onCompositionStart={() => {
          isComposingRef.current = true;
        }}
        onCompositionEnd={(e) => {
          isComposingRef.current = false;
          const target = e.target as HTMLElement;
          onChange(target.innerHTML);
        }}
        data-placeholder={placeholder}
        suppressContentEditableWarning={true}
      />
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
