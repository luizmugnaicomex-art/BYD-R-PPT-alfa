
import type React from 'react';

export type Language = 'pt-BR' | 'en-US' | 'zh-CN';

export interface TableHeader {
    key: string;
    label: string;
    sortable?: boolean;
}

export interface TableRow {
    // FIX: The index signature is updated to allow for boolean, null, and undefined values,
    // which are present in properties like `isParent` and `parentId`.
    [key:string]: string | number | boolean | null | undefined;
    id?: string;
    isParent?: boolean;
    parentId?: string | null;
}

export interface ChartData {
    label: string;
    value: number;
    color?: string;
}

export interface ProductionChartData {
    labels: string[];
    dataPoints: number[];
    status: string[];
}

export interface NewsArticle {
    title: string;
    date: string;
    url: string;
}

export interface ListItem {
    title: string;
    desc: string;
}

export interface KeyMetric {
    icon: React.ReactNode;
    value: string;
    title: string;
    description: string;
}

export type TranslationValue = string | TableHeader[] | TableRow[] | ChartData[] | NewsArticle[] | ProductionChartData | ListItem[];

export type Translations = {
    [lang in Language]: {
        [key: string]: TranslationValue;
    };
};

export type SectionKey = 'fabrica' | 'compromisso' | 'noticias' | 'numeros' | 'gestao' | 'documentacao_pendente' | 'propostas';

export type SectionContent = {
    [lang in Language]: {
        [key in SectionKey]: string;
    }
}
