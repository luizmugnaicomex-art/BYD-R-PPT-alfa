import React, { useEffect, useRef, useState } from 'react';
import { SparklesIcon } from './Icons';

interface SectionCardProps {
    sectionKey: string;
    title: string;
    focusText: string;
    onSummarize: () => void;
    children: React.ReactNode;
    t: (key: string) => string;
}

const SectionCard: React.FC<SectionCardProps> = ({ sectionKey, title, focusText, onSummarize, children, t }) => {
    const titleMatch = title.match(/^(\d+)\.\s*(.*)/);
    const [isInView, setIsInView] = useState(false);
    const sectionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                    observer.unobserve(entry.target);
                }
            },
            {
                root: null,
                rootMargin: '0px',
                threshold: 0.1
            }
        );

        const currentRef = sectionRef.current;
        if (currentRef) {
            observer.observe(currentRef);
        }

        return () => {
            if (currentRef) {
                observer.unobserve(currentRef);
            }
        };
    }, []);

    return (
        <section 
            id={sectionKey} 
            ref={sectionRef}
            className={`p-6 md:p-8 bg-white/60 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-lg ring-1 ring-slate-900/5 dark:ring-white/10 animate-on-scroll ${isInView ? 'is-in-view' : ''}`}
        >
            <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <div className="flex-1">
                     <div className="relative mb-4">
                        {titleMatch ? (
                            <>
                                <span className="absolute -left-2 -top-2 text-7xl font-black text-slate-200/80 dark:text-slate-700/80 select-none z-0">{titleMatch[1]}</span>
                                <h2 className="relative z-10 text-2xl md:text-3xl font-bold text-slate-900 dark:text-white pt-5 pl-2" dangerouslySetInnerHTML={{ __html: titleMatch[2] }}/>
                            </>
                        ) : (
                             <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white" dangerouslySetInnerHTML={{ __html: title }}/>
                        )}
                        <div className="h-1 bg-gradient-to-r from-[var(--byd-dark-blue)] to-[var(--byd-light-blue)] rounded-full w-24 mt-2"></div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 italic max-w-4xl" dangerouslySetInnerHTML={{ __html: focusText }}/>
                </div>
                <button
                    onClick={onSummarize}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[var(--byd-dark-blue)] to-[var(--byd-light-blue)] text-white font-semibold rounded-lg shadow-md hover:shadow-lg hover:scale-105 transform transition-all duration-300 no-print"
                >
                    <SparklesIcon />
                    {t('summarize_section')}
                </button>
            </div>
            
            <div className="mt-6">
                {children}
            </div>
        </section>
    );
};

export default SectionCard;