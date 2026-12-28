export interface Category {
    id: string;
    name: string;
    icon: string;
}

export interface StepImage {
    url: string;
    caption?: string;
}

export interface Step {
    title: string;
    description: string;
    expected: string;

    failure?: string;
    warning?: string;

    commands?: string[];
    images?: StepImage[];
}

export interface Article {
    id: string;
    title: string;
    category: string;
    minutes: number;

    symptoms: string;
    keywords: string;
    escalation: string;

    steps: Step[];
}