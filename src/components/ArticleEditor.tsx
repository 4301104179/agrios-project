import React from 'react';

interface ArticleEditorProps {
  content: string;
  className?: string;
}

export default function ArticleEditor({ content, className = "" }: ArticleEditorProps) {
  return (
    <div 
      className={`prose prose-lg max-w-none prose-headings:text-gray-900 prose-headings:font-semibold prose-p:text-gray-700 prose-p:leading-relaxed prose-img:rounded-lg prose-img:shadow-md prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:bg-blue-50 prose-blockquote:italic prose-strong:text-gray-900 prose-strong:font-semibold prose-a:text-blue-600 prose-a:no-underline hover:prose-a:text-blue-800 prose-code:bg-gray-100 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm prose-pre:bg-gray-50 prose-pre:p-4 prose-pre:rounded-lg prose-table:border-collapse prose-th:bg-gray-50 prose-th:font-semibold prose-th:border prose-th:border-gray-300 prose-td:border prose-td:border-gray-300 ${className}`}
      dangerouslySetInnerHTML={{ __html: content }}
      style={{
        lineHeight: '1.6',
        fontSize: '16px',
        color: '#374151',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}
    />
  );
}
