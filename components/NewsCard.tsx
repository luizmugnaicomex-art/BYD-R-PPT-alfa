import React from 'react';
import type { NewsArticle } from '../types';
import ImageUploader from './ImageUploader';
import { CalendarDaysIcon, ArrowRightIcon } from './Icons';

interface NewsCardProps {
    article: NewsArticle;
    image: string;
    onImageUpload: (dataUrl: string) => void;
    t: (key: string) => string;
}

const NewsCard: React.FC<NewsCardProps> = ({ article, image, onImageUpload, t }) => {
    return (
        <div
            className="group flex flex-col bg-white/50 dark:bg-slate-800/50 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden ring-1 ring-slate-900/5 dark:ring-white/10"
        >
            <div className="relative aspect-video">
                {image ? (
                    <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={article.title}
                    >
                        <img 
                            src={image} 
                            alt={article.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    </a>
                ) : (
                    <div className="w-full h-full bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center p-4">
                        <span className="text-slate-500 dark:text-slate-400 text-center text-sm italic">{article.title}</span>
                    </div>
                )}
                <div className="absolute top-2 right-2 no-print">
                   <ImageUploader onImageUpload={onImageUpload} buttonText={t('upload_image_cta')} />
                </div>
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-base font-bold text-slate-800 dark:text-white flex-grow">
                    <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--byd-medium-blue)] dark:hover:text-[var(--byd-light-blue)] transition-colors"
                    >
                        {article.title}
                    </a>
                </h3>
                <div className="flex justify-between items-center mt-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <CalendarDaysIcon className="w-4 h-4" />
                        <span>{article.date}</span>
                    </div>
                    <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs font-semibold text-[var(--byd-medium-blue)] dark:text-[var(--byd-light-blue)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    >
                        {t('read_more_cta')}
                        <ArrowRightIcon className="w-3 h-3" />
                    </a>
                </div>
            </div>
        </div>
    );
};

export default NewsCard;