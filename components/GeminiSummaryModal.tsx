import React from 'react';
import { SparklesIcon } from './Icons';

interface GeminiSummaryModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    summary: string;
    isLoading: boolean;
    error: string | null;
}

const GeminiSummaryModal: React.FC<GeminiSummaryModalProps> = ({ isOpen, onClose, title, summary, isLoading, error }) => {
    if (!isOpen) return null;
    
    const createMarkup = (htmlString: string) => {
        // A simple markdown to HTML converter
        let html = htmlString
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
            .replace(/\*(.*?)\*/g, '<em>$1</em>')       // Italic
            .replace(/`([^`]+)`/g, '<code class="bg-slate-200 dark:bg-slate-700 px-1 rounded">$1</code>') // Inline code
            .replace(/^### (.*$)/g, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>') // H3
            .replace(/^## (.*$)/g, '<h2 class="text-xl font-bold mt-6 mb-3">$1</h2>')     // H2
            .replace(/^# (.*$)/g, '<h1 class="text-2xl font-extrabold mt-8 mb-4">$1</h1>')   // H1
            .replace(/^\s*-\s(.*)/gm, '<li class="ml-6">$1</li>') // List items
            .replace(/<li>/g, '<li class="list-disc">')
            .replace(/\n/g, '<br />'); // Newlines

        return { __html: html };
    };

    return (
        <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center p-4 transition-opacity duration-300"
            onClick={onClose}
        >
            <div 
                className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col transform transition-all duration-300 scale-95 animate-modal-enter"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <SparklesIcon className="text-[var(--byd-medium-blue)]"/>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white" dangerouslySetInnerHTML={{__html: `AI Summary: ${title}`}} />
                    </div>
                    <button 
                        onClick={onClose} 
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                        aria-label="Close modal"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center space-y-4 text-center h-48">
                            <div className="w-10 h-10 border-4 border-[var(--byd-medium-blue)] border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-slate-600 dark:text-slate-300 font-semibold">Generating summary...</p>
                        </div>
                    )}
                    {error && (
                        <div className="p-4 bg-red-100 dark:bg-red-900/50 border-l-4 border-red-500 text-red-700 dark:text-red-300 rounded-md">
                            <p className="font-bold">Error</p>
                            <p>{error}</p>
                        </div>
                    )}
                    {!isLoading && !error && (
                         <div className="prose prose-slate dark:prose-invert max-w-none" dangerouslySetInnerHTML={createMarkup(summary)} />
                    )}
                </div>
            </div>
            <style>{`
                @keyframes modal-enter {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-modal-enter {
                    animation: modal-enter 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>
        </div>
    );
};

export default GeminiSummaryModal;