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
          
          {/* Text Color Dropdown */}
          <div className="relative">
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
