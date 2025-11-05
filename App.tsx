
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { translations, sectionContents } from './constants';
import type { Language, SectionKey, ProductionChartData } from './types';
import { summarizeText } from './services/geminiService';
import Navbar from './components/Navbar';
import SectionCard from './components/SectionCard';
import GeminiSummaryModal from './components/GeminiSummaryModal';
import { FooterLogo } from './components/FooterLogo';
import { UsersIcon, BriefcaseIcon, ArrowTrendingUpIcon, BanknotesIcon, DocumentIcon, CarIcon, ArrowUpIcon, TrophyIcon, CheckCircleIcon, ArrowRightIcon } from './components/Icons';
import KeyMetricCard from './components/KeyMetricCard';
import BarChart from './components/BarChart';
import PieChart from './components/PieChart';
import InteractiveTable from './components/InteractiveTable';
import ImageCarousel from './components/ImageCarousel';
import NewsCard from './components/NewsCard';

declare global {
    interface Window {
        PptxGenJS: any;
        html2canvas: any;
        Chart: any;
        ChartAnnotation: any;
    }
}

// --- START OF INLINED COMPONENTS ---

interface SimpleMetricCardProps {
    title: string;
    value: string;
    description: string;
    // FIX: Specify that the icon prop's element can accept a className to resolve overload error.
    icon?: React.ReactElement<{ className?: string }>;
    color?: 'default' | 'green';
}

const SimpleMetricCard: React.FC<SimpleMetricCardProps> = ({ title, value, description, icon, color = 'default' }) => {
    const isGreen = color === 'green';
    
    const baseClasses = "p-6 rounded-2xl shadow-lg border";
    const colorClasses = isGreen 
        ? "bg-green-900/20 dark:bg-green-900/50 border-green-700/50 dark:border-green-700" 
        : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700";
    
    const titleColor = isGreen ? "text-green-700 dark:text-green-300" : "text-slate-500 dark:text-slate-400";
    const valueColor = isGreen ? "text-green-600 dark:text-green-300" : "text-slate-900 dark:text-white";
    const descColor = isGreen ? "text-green-700 dark:text-green-300" : "text-slate-500 dark:text-slate-400";
    const iconColor = isGreen ? "text-green-500 dark:text-green-400" : "";


    return (
        <div className={`${baseClasses} ${colorClasses}`}>
            <h3 className={`text-sm font-medium uppercase tracking-wider ${titleColor}`}>{title}</h3>
            <div className="flex items-center gap-2 mt-2">
                {React.isValidElement(icon) && React.cloneElement(icon, { className: `w-8 h-8 ${iconColor}` })}
                <p className={`text-4xl font-bold ${valueColor}`}>{value}</p>
            </div>
            <p className={descColor}>{description}</p>
        </div>
    );
};

interface ProductionChartProps {
    data: ProductionChartData;
    theme: 'light' | 'dark';
    target: number;
    targetLabel: string;
}

const ProductionChart: React.FC<ProductionChartProps> = ({ data, theme, target, targetLabel }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const chartRef = useRef<any | null>(null); // Use 'any' for Chart instance to avoid type conflicts

    useEffect(() => {
        if (!canvasRef.current || !window.Chart) return;
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;

        if (chartRef.current) {
            chartRef.current.destroy();
        }

        const isDark = theme === 'dark';
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
        const tickColor = isDark ? '#9ca3af' : '#4b5563';
        
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(0, 114, 206, 0.5)'); // byd-light-blue
        gradient.addColorStop(1, 'rgba(0, 114, 206, 0)');

        const dataLabelsPlugin = {
            id: 'customDataLabels',
            afterDatasetsDraw(chart: any) {
                const { ctx } = chart;
                ctx.save();
                
                const textColor = isDark ? '#e2e8f0' : '#1e293b'; // slate-200 or slate-800
                ctx.font = '600 12px sans-serif';
                ctx.fillStyle = textColor;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';

                const dataset = chart.data.datasets[0];
                const meta = chart.getDatasetMeta(0);

                meta.data.forEach((element: any, index: number) => {
                    const value = dataset.data[index];
                    const formattedValue = value.toLocaleString('de-DE');
                    ctx.fillText(formattedValue, element.x, element.y - 10);
                });

                ctx.restore();
            }
        };

        const chartPlugins = [dataLabelsPlugin, window.ChartAnnotation].filter(Boolean);

        chartRef.current = new window.Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Units',
                    data: data.dataPoints,
                    fill: true,
                    backgroundColor: gradient,
                    borderColor: 'var(--byd-light-blue)',
                    borderWidth: 3,
                    tension: 0.4,
                    pointBackgroundColor: 'var(--byd-light-blue)',
                    pointRadius: 5,
                    pointHoverRadius: 7,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        top: 30
                    }
                },
                scales: {
                    y: {
                        min: 4500,
                        max: 6500,
                        ticks: { color: tickColor, font: { size: 12, weight: '500' } },
                        grid: { color: gridColor, drawBorder: false }
                    },
                    x: {
                        ticks: { color: tickColor, font: { size: 12, weight: '500' } },
                        grid: { display: false, drawBorder: false }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: true,
                        backgroundColor: isDark ? '#0f172a' : '#ffffff',
                        titleColor: isDark ? '#cbd5e1' : '#1e293b',
                        bodyColor: isDark ? '#e2e8f0' : '#334155',
                        borderColor: isDark ? '#334155' : '#e2e8f0',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: (context: any) => ` ${context.parsed.y.toLocaleString('de-DE')} units (${data.status[context.dataIndex]})`
                        }
                    },
                    annotation: {
                        annotations: {
                            targetLine: {
                                type: 'line',
                                yMin: target,
                                yMax: target,
                                borderColor: 'var(--byd-accent-red)',
                                borderWidth: 2,
                                borderDash: [6, 6],
                                label: {
                                    content: targetLabel,
                                    enabled: true,
                                    position: 'end',
                                    backgroundColor: 'rgba(200, 0, 0, 0.8)',
                                    color: '#ffffff',
                                    font: { weight: '600' },
                                    cornerRadius: 6,
                                    padding: 6
                                }
                            }
                        }
                    }
                },
                interaction: {
                    mode: 'index',
                    intersect: false,
                }
            },
            plugins: chartPlugins
        });

        return () => {
            if (chartRef.current) {
                chartRef.current.destroy();
            }
        };
    }, [data, theme, target, targetLabel]);

    return (
        <div className="relative h-96 w-full">
            <canvas ref={canvasRef}></canvas>
        </div>
    );
};


// --- END OF INLINED COMPONENTS ---

const App = () => {
    const [language, setLanguage] = useState<Language>('pt-BR');
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    });
    const [isExporting, setIsExporting] = useState(false);

    const [factoryImages, setFactoryImages] = useState(() => {
        try {
            const saved = localStorage.getItem('byd_factory_images');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length === 3) {
                    return parsed;
                }
            }
        } catch (e) {
            console.error("Failed to load factory images from localStorage", e);
        }
        return [
            'https://www.byd.com/br/wp-content/uploads/2024/07/flutuante-byd-eletrico-1-1.jpeg',
            'https://www.byd.com/br/wp-content/uploads/2023/07/BYD_king-e1-1.jpg',
            'https://www.byd.com/br/wp-content/uploads/2024/05/BYD-Shark-2-scaled.jpg',
        ];
    });
     const [newsImages, setNewsImages] = useState(() => {
        try {
            const saved = localStorage.getItem('byd_news_images');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length === 6) {
                    return parsed;
                }
            }
        } catch (e) {
            console.error("Failed to load news images from localStorage", e);
        }
        return Array(6).fill('');
    });

    const [isSummaryModalOpen, setSummaryModalOpen] = useState(false);
    const [summaryContent, setSummaryContent] = useState('');
    const [summaryTitle, setSummaryTitle] = useState('');
    const [isSummaryLoading, setSummaryLoading] = useState(false);
    const [summaryError, setSummaryError] = useState<string | null>(null);

    const t = useCallback((key: string): any => {
        return translations[language][key] || key;
    }, [language]);

    useEffect(() => {
        document.documentElement.lang = language.split('-')[0];
        document.title = t('doc_title');
    }, [language, t]);

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [theme]);

    useEffect(() => {
        try {
            localStorage.setItem('byd_factory_images', JSON.stringify(factoryImages));
        } catch (e) {
            console.error("Failed to save factory images to localStorage", e);
        }
    }, [factoryImages]);

    useEffect(() => {
        try {
            localStorage.setItem('byd_news_images', JSON.stringify(newsImages));
        } catch (e) {
            console.error("Failed to save news images to localStorage", e);
        }
    }, [newsImages]);

    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };

    const handleSummarize = async (sectionKey: SectionKey) => {
        const title = t(`nav_${sectionKey}`);
        setSummaryTitle(title);
        setSummaryModalOpen(true);
        setSummaryLoading(true);
        setSummaryError(null);
        setSummaryContent('');

        try {
            const textToSummarize = sectionContents[language][sectionKey];
            if (!textToSummarize) {
                throw new Error("No content available for this section.");
            }
            const summary = await summarizeText(textToSummarize, language);
            setSummaryContent(summary);
        } catch (error) {
            console.error(error);
            setSummaryError('Failed to generate summary. Please check your API key and try again.');
        } finally {
            setSummaryLoading(false);
        }
    };
    
    const handleExportPPT = useCallback(async () => {
        if (isExporting || !window.PptxGenJS || !window.html2canvas) {
            return;
        }
        setIsExporting(true);
        document.body.classList.add('is-exporting');

        try {
            const pptx = new window.PptxGenJS();
            
            // --- Presentation Metadata & Settings ---
            pptx.author = 'BYD Brazil';
            pptx.company = 'Build Your Dreams';
            pptx.title = t('doc_title');
            pptx.layout = 'LAYOUT_WIDE';
            
            // --- Slide Number Configuration ---
            pptx.slideNumber = {
                x: 0.5, 
                y: '95%', 
                color: '666666', 
                fontSize: 10,
            };

            // --- Define a Master Slide for the Title ---
            pptx.defineSlideMaster({
                title: 'TITLE_SLIDE',
                background: { color: '002B61' }, // BYD Dark Blue
            });

            // --- Add Title Slide ---
            const titleSlide = pptx.addSlide({ masterName: 'TITLE_SLIDE' });
            titleSlide.addText(t('doc_title'), {
                x: 0.5, y: 1.5, w: '90%', h: 1.5,
                align: 'center', fontSize: 36, bold: true, color: 'FFFFFF',
            });
            titleSlide.addText(`Date: ${new Date().toLocaleDateString(t('locale'))}`, {
                x: 0.5, y: 3.0, w: '90%', h: 0.5,
                align: 'center', fontSize: 18, color: 'A9D0F5', // BYD Pale Blue
            });

            // --- Add Content Slides from Sections ---
            const mainContent = document.querySelector('main');
            if (!mainContent) throw new Error('Main content area not found for export.');

            const sections = mainContent.querySelectorAll('section');
            for (const [index, section] of sections.entries()) {
                const slide = pptx.addSlide();
                
                // Add a contextual title to each content slide
                const sectionTitleElement = section.querySelector('h2');
                let slideTitle = sectionTitleElement?.textContent || `Section ${index + 1}`;
                const sectionNumberSpan = section.querySelector('span.text-7xl');
                if (sectionNumberSpan) {
                    slideTitle = `${sectionNumberSpan.textContent}. ${slideTitle}`;
                }
                slide.addText(slideTitle, { x: 0.4, y: 0.1, w: '90%', h: 0.3, fontSize: 12, bold: true, color: '002B61' });

                // Capture a high-quality image of the section
                const canvas = await window.html2canvas(section, {
                    scale: 3, // Increased scale for higher resolution
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#ffffff', // Force a clean white background for consistency
                    logging: false,
                    onclone: (clonedDoc) => {
                        // Ensure elements that are animated-on-scroll are fully visible in the capture
                        clonedDoc.querySelectorAll('.animate-on-scroll').forEach(el => {
                            const styleEl = el as HTMLElement;
                            styleEl.classList.add('is-in-view');
                            styleEl.style.opacity = '1';
                            styleEl.style.transform = 'none';
                            styleEl.style.animation = 'none';
                            styleEl.style.transition = 'none';
                        });
                    }
                });
                
                const dataUrl = canvas.toDataURL('image/png', 1.0); // Use full quality PNG
                // Adjust position and size to fit with the new title
                slide.addImage({ data: dataUrl, w: 9.2, h: 5.175, x: 0.4, y: 0.45 });
            }

            await pptx.writeFile({ fileName: 'BYD_RFB_Strategic_Agenda.pptx' });
        } catch (error) {
            console.error("Error exporting to PPTX:", error);
            alert("Failed to export presentation. Please try again.");
        } finally {
            setIsExporting(false);
            document.body.classList.remove('is-exporting');
        }
    }, [isExporting, t]);

    const handleFactoryImageUpload = (index: number, dataUrl: string) => {
        setFactoryImages(prev => {
            const newImages = [...prev];
            newImages[index] = dataUrl;
            return newImages;
        });
    };
    
    const handleNewsImageUpload = (index: number, dataUrl: string) => {
        setNewsImages(prev => {
            const newImages = [...prev];
            newImages[index] = dataUrl;
            return newImages;
        });
    };

    return (
        <div className="bg-slate-50 dark:bg-slate-900 min-h-screen font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300">
            <Navbar 
                language={language} 
                setLanguage={setLanguage} 
                theme={theme} 
                toggleTheme={toggleTheme} 
                t={t}
                onExportPPT={handleExportPPT}
                isExporting={isExporting}
            />
            
            <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-8 mt-8">
                <SectionCard sectionKey="fabrica" title={t('sec1_title')} focusText={t('sec1_focus')} onSummarize={() => handleSummarize('fabrica')} t={t}>
                    <ImageCarousel images={factoryImages} onImageUpload={handleFactoryImageUpload} t={t} />
                </SectionCard>

                <SectionCard sectionKey="compromisso" title={t('sec2_title')} focusText={t('sec2_focus')} onSummarize={() => handleSummarize('compromisso')} t={t}>
                    <div className="grid md:grid-cols-3 gap-6">
                        <KeyMetricCard icon={<BriefcaseIcon />} value={t('sec2_metric1_val')} title={t('sec2_metric1_title')} description={t('sec2_metric1_desc')} />
                        <KeyMetricCard icon={<UsersIcon />} value={t('sec2_metric2_val')} title={t('sec2_metric2_title')} description={t('sec2_metric2_desc')} color="green" />
                        <KeyMetricCard icon={<ArrowTrendingUpIcon />} value={t('sec2_metric3_val')} title={t('sec2_metric3_title')} description={t('sec2_metric3_desc')} />
                    </div>
                    <div className="mt-8 text-center bg-white/50 dark:bg-slate-800/50 p-6 rounded-lg">
                        <h3 className="text-xl font-bold">{t('sec2_conclusion_title')}</h3>
                        <p className="mt-2 max-w-3xl mx-auto text-slate-600 dark:text-slate-400">{t('sec2_conclusion_desc')}</p>
                    </div>
                </SectionCard>

                <SectionCard sectionKey="noticias" title={t('sec3_title')} focusText={t('sec3_focus')} onSummarize={() => handleSummarize('noticias')} t={t}>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(t('news_data') as any[]).map((article, index) => (
                            <NewsCard key={index} article={article} image={newsImages[index]} onImageUpload={(dataUrl) => handleNewsImageUpload(index, dataUrl)} t={t} />
                        ))}
                    </div>
                </SectionCard>

                <SectionCard sectionKey="numeros" title={t('sec4_title')} focusText={t('sec4_focus')} onSummarize={() => handleSummarize('numeros')} t={t}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                        <SimpleMetricCard 
                            title={t('sec4_kpi1_title')}
                            value={t('sec4_kpi1_val')}
                            description={t('sec4_kpi1_desc')}
                        />
                        <SimpleMetricCard 
                            title={t('sec4_kpi2_title')}
                            value={t('sec4_kpi2_val')}
                            description={t('sec4_kpi2_desc')}
                        />
                        <SimpleMetricCard 
                            title={t('sec4_kpi3_title')}
                            value={t('sec4_kpi3_val')}
                            description={t('sec4_kpi3_desc')}
                            icon={<ArrowUpIcon />}
                            color="green"
                        />
                    </div>
                    <div className="bg-white/50 dark:bg-slate-800/50 p-4 sm:p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-1">{t('sec4_production_title')}</h3>
                        <p className="text-slate-600 dark:text-slate-400 mb-6" dangerouslySetInnerHTML={{ __html: t('sec4_production_desc') }} />
                        <ProductionChart 
                            data={t('production_chart_data')} 
                            theme={theme}
                            target={6000}
                            targetLabel={t('production_chart_target_label')}
                        />
                    </div>
                    <div className="mt-8">
                        <InteractiveTable
                            headers={t('october_breakdown_headers')}
                            data={t('october_breakdown_data')}
                            initialSortKey="model"
                            collapsible
                            title={t('sec4_october_breakdown_title')}
                            t={t}
                        />
                    </div>
                </SectionCard>

                <SectionCard sectionKey="gestao" title={t('sec5_title')} focusText={t('sec5_focus')} onSummarize={() => handleSummarize('gestao')} t={t}>
                    <div className="grid lg:grid-cols-2 gap-8">
                        <div className="bg-white/50 dark:bg-slate-800/50 p-6 rounded-lg">
                            <div className="h-20">
                                <BarChart data={t('sec5_awaiting_data')} />
                            </div>
                            <h3 className="text-xl font-bold my-4">{t('sec5_chart1_title')}</h3>
                            <div className="h-44">
                                <BarChart data={t('sec5_warehouse_data')} />
                            </div>
                        </div>
                        <div className="bg-white/50 dark:bg-slate-800/50 p-6 rounded-lg">
                            <h3 className="text-xl font-bold mb-4">{t('sec5_chart2_title')}</h3>
                            <div className="h-64">
                                <PieChart data={t('cargo_status_data')} />
                            </div>
                        </div>
                    </div>
                    <div className="mt-8 text-center bg-gradient-to-r from-blue-50 via-white to-blue-50 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 p-8 rounded-lg border-t-4 border-[var(--byd-medium-blue)] shadow-lg">
                        <div className="flex justify-center items-center mb-4">
                            <TrophyIcon className="w-10 h-10 text-yellow-500 mr-4" />
                            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('sec5_highlight_title')}</h3>
                        </div>
                        <p className="text-lg max-w-3xl mx-auto text-slate-600 dark:text-slate-300" dangerouslySetInnerHTML={{ __html: t('sec5_highlight_desc') }}/>
                    </div>
                </SectionCard>

                <SectionCard sectionKey="documentacao_pendente" title={t('sec6_title')} focusText={t('sec6_focus')} onSummarize={() => handleSummarize('documentacao_pendente')} t={t}>
                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                         <KeyMetricCard icon={<DocumentIcon />} value={t('sec6_metric1_val')} title={t('sec6_metric1_title')} description={t('sec6_metric1_desc')} color="red" />
                         <KeyMetricCard icon={<CarIcon />} value={t('sec6_metric2_val')} title={t('sec6_metric2_title')} description={t('sec6_metric2_desc')} color="red" />
                         <KeyMetricCard icon={<BanknotesIcon />} value={t('sec6_metric3_val')} title={t('sec6_metric3_title')} description={t('sec6_metric3_desc')} color="red" />
                    </div>
                    <InteractiveTable 
                        headers={t('po_headers')} 
                        data={t('po_data')} 
                        initialSortKey="po"
                        collapsible
                        title={t('sec6_table_title')}
                        t={t}
                    />
                    <div className="mt-6 p-4 bg-amber-100 dark:bg-amber-900/50 border-l-4 border-amber-500 text-amber-800 dark:text-amber-200 rounded-md">
                        <p className="font-bold">{t('sec6_note_title')}</p>
                        <p>{t('sec6_note_desc')}</p>
                    </div>
                </SectionCard>

                <SectionCard sectionKey="propostas" title={t('sec7_title')} focusText={t('sec7_focus')} onSummarize={() => handleSummarize('propostas')} t={t}>
                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Achievements Column */}
                        <div className="bg-green-50 dark:bg-green-900/30 p-6 rounded-lg border-l-4 border-green-500">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">{t('sec7_achievements_title')}</h3>
                            <div className="space-y-4">
                                {(t('sec7_achievements_list') as any[]).map((item, index) => (
                                    <div key={index} className="flex gap-4">
                                        <CheckCircleIcon className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-semibold">{item.title}</h4>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Proposals Column */}
                        <div className="bg-blue-50 dark:bg-blue-900/30 p-6 rounded-lg border-l-4 border-blue-500">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">{t('sec7_proposals_title')}</h3>
                            <div className="space-y-4">
                                {(t('sec7_proposals_list') as any[]).map((item, index) => (
                                    <div key={index} className="flex gap-4">
                                        <ArrowRightIcon className="w-6 h-6 text-blue-500 mt-1 flex-shrink-0" />
                                        <div>
                                            <h4 className="font-semibold">{item.title}</h4>
                                            <p className="text-slate-600 dark:text-slate-400 text-sm">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="mt-8 text-center bg-gradient-to-r from-[var(--byd-dark-blue)] to-[var(--byd-light-blue)] text-white p-6 rounded-lg">
                        <h3 className="text-xl font-bold">{t('sec7_conclusion_title')}</h3>
                        <p className="mt-2 max-w-3xl mx-auto">{t('sec7_conclusion_desc')}</p>
                    </div>
                </SectionCard>

            </main>
            
            <footer className="max-w-7xl mx-auto py-8 px-4 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center gap-4">
                <FooterLogo className="w-12 h-12" />
                <p className="text-sm font-semibold">{t('footer_slogan')}</p>
            </footer>

            <GeminiSummaryModal 
                isOpen={isSummaryModalOpen}
                onClose={() => setSummaryModalOpen(false)}
                title={summaryTitle}
                summary={summaryContent}
                isLoading={isSummaryLoading}
                error={summaryError}
            />

        </div>
    );
};

export default App;
