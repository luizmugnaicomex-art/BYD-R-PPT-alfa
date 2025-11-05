
import React from 'react';
import type { Language } from '../types';
import { SunIcon, MoonIcon, FilePptIcon, SpinnerIcon } from './Icons';

interface NavbarProps {
    language: Language;
    setLanguage: (lang: Language) => void;
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    t: (key: string) => string;
    onExportPPT: () => void;
    isExporting: boolean;
}

const LanguageButton: React.FC<{
    lang: Language;
    currentLang: Language;
    setLanguage: (lang: Language) => void;
    children: React.ReactNode;
    title: string;
}> = ({ lang, currentLang, setLanguage, children, title }) => {
    const isActive = lang === currentLang;
    const baseClasses = "px-3 py-1 rounded-full transition duration-150 text-xs font-semibold";
    const activeClasses = "text-white bg-[var(--byd-dark-blue)] hover:bg-[var(--byd-medium-blue)]";
    const inactiveClasses = "text-slate-700 dark:text-white bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500";
    return (
        <button onClick={() => setLanguage(lang)} className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`} title={title}>
            {children}
        </button>
    );
};


const Navbar: React.FC<NavbarProps> = ({ language, setLanguage, theme, toggleTheme, t, onExportPPT, isExporting }) => {
    const navLinks: (keyof import('../types').SectionContent['pt-BR'])[] = ['fabrica', 'compromisso', 'noticias', 'numeros', 'gestao', 'documentacao_pendente', 'propostas'];

    const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
        e.preventDefault();
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md transition-colors duration-300 no-print">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-3">
                    <h1 className="text-lg md:text-xl font-bold text-slate-800 dark:text-white whitespace-nowrap" dangerouslySetInnerHTML={{ __html: t('app_title')}} />
                    
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={onExportPPT}
                            disabled={isExporting}
                            className="p-2 rounded-full text-slate-700 dark:text-[var(--byd-light-blue)] bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                            title={isExporting ? 'Exporting Presentation...' : 'Export as PPTX'}
                        >
                            {isExporting ? <SpinnerIcon /> : <FilePptIcon />}
                        </button>
                        <button 
                            id="theme-toggle" 
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-slate-700 dark:text-yellow-400 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition duration-150"
                            aria-label="Toggle theme"
                            title={t(theme === 'light' ? 'tooltip_toggle_theme_light' : 'tooltip_toggle_theme_dark')}
                        >
                            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                        </button>
                        <LanguageButton lang="pt-BR" currentLang={language} setLanguage={setLanguage} title={t('tooltip_lang_pt')}>PT</LanguageButton>
                        <LanguageButton lang="en-US" currentLang={language} setLanguage={setLanguage} title={t('tooltip_lang_en')}>EN</LanguageButton>
                        <LanguageButton lang="zh-CN" currentLang={language} setLanguage={setLanguage} title={t('tooltip_lang_zh')}>中文</LanguageButton>
                    </div>
                </div>

                <div className="flex justify-center items-center py-2 border-t border-slate-200 dark:border-slate-700">
                     <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                        {navLinks.map(link => (
                            <a 
                                key={link} 
                                href={`#${link}`} 
                                onClick={(e) => handleNavLinkClick(e, link)}
                                className="hover:text-[var(--byd-medium-blue)] dark:hover:text-[var(--byd-light-blue)] transition duration-150 cursor-pointer" 
                                dangerouslySetInnerHTML={{__html: t(`nav_${link}`)}} />
                        ))}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
