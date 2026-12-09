import { z } from 'zod';

export const projectSchema = z.object({
    title: z.string().min(2, 'Project title is required').max(200),
    slug: z.string().min(2, 'Slug is required').max(200),
    summary: z.string().min(5, 'Summary is required').max(500),
    description: z.string().optional().default(''),
    category: z.string().optional().default('ai-ml'),
    techStack: z.union([z.array(z.string()), z.string()]).optional().default([]),
    technologies: z.union([z.array(z.string()), z.string()]).optional().default([]),
    imageUrl: z.string().url('Invalid thumbnail URL').optional().or(z.literal('')),
    extraImageUrl: z.string().url('Invalid extra image URL').optional().or(z.literal('')),
    videoUrl: z.string().url('Invalid video URL').optional().or(z.literal('')),
    githubUrl: z.string().url('Invalid GitHub URL').optional().or(z.literal('')),
    liveUrl: z.string().url('Invalid Live Demo URL').optional().or(z.literal('')),
    demoUrl: z.string().url('Invalid Demo URL').optional().or(z.literal('')),
    paperUrl: z.string().url('Invalid Paper URL').optional().or(z.literal('')),
    featured: z.boolean().optional().default(false),
    isFeatured: z.boolean().optional().default(false),
    published: z.boolean().optional().default(true),
    orderIndex: z.coerce.number().int().optional().default(0),
});

export const publicationSchema = z.object({
    title: z.string().min(3, 'Paper title is required').max(300),
    authors: z.string().min(2, 'Authors list is required').max(400),
    venue: z.string().min(2, 'Journal or Conference venue is required').max(250),
    year: z.coerce.number().int().min(2000).max(2100).default(2026),
    publicationType: z.string().default('journal'),
    abstract: z.string().optional().default(''),
    description: z.string().optional().default(''),
    doiUrl: z.string().url('Invalid DOI / Paper URL').optional().or(z.literal('')),
    paperUrl: z.string().url('Invalid Paper URL').optional().or(z.literal('')),
    pdfUrl: z.string().url('Invalid PDF URL').optional().or(z.literal('')),
    codeUrl: z.string().url('Invalid Code Repository URL').optional().or(z.literal('')),
    isFeatured: z.boolean().optional().default(false),
    published: z.boolean().default(true),
});

export interface PublicationItem {
    id: string;
    title: string;
    authors: string[] | string;
    venue: string;
    year: number;
    publication_type: string;
    abstract?: string | null;
    doi_url?: string | null;
    pdf_url?: string | null;
    code_url?: string | null;
    published: boolean;
}

export function formatAuthors(authors: string[] | string): string {
    return Array.isArray(authors) ? authors.join(', ') : authors || '';
}

export const feedPostSchema = z.object({
    caption: z.string().min(1, 'Caption cannot be empty').max(3000, 'Caption is too long'),
    imageUrl: z.string().optional().default(''),
    published: z.boolean().default(true),
});

export const commentSchema = z.object({
    activityId: z.string().uuid('Invalid post ID'),
    authorName: z.string().min(1, 'Name is required').max(80, 'Name is too long'),
    content: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment is too long'),
    honeypot: z.string().max(0, 'Spam detected').optional().default(''),
});

export const cvLinkSchema = z.object({
    label: z.string().min(2, 'Label is required (e.g. Academic CV 2026)').max(100),
    url: z.string().url('Please provide a valid URL or upload a PDF'),
    setActive: z.boolean().default(true),
});

export const heroMediaSchema = z.object({
    label: z.string().min(2, 'Label is required (e.g. Lab Portrait 2026)').max(100),
    mediaType: z.enum(['image', 'video']),
    url: z.string().url('Please provide a valid URL or upload a file'),
    setActive: z.boolean().default(true),
});

export const heroBgSchema = z.object({
    label: z.string().min(2, 'Label is required').max(120),
    mediaType: z.enum(['image', 'video']),
    url: z.string().url('Please provide a valid URL or upload a file'),
    setActive: z.boolean().default(true),
});

export const certificationSchema = z.object({
    title: z.string().min(2, 'Certificate title is required').max(200),
    imageUrl: z.string().url('Please upload a certificate image, paste a valid URL, or select from library'),
    issuer: z.string().optional().default(''),
    issuedDate: z.string().optional().default(''),
    credentialUrl: z.string().url('Invalid credential verification URL').optional().or(z.literal('')),
    published: z.boolean().default(true),
});

export const aboutSchema = z.object({
    subtitle: z.string().min(5, 'Subtitle is required').max(300),
    bioParagraphs: z.string().min(20, 'Biography cannot be empty').max(6000),
    researchObjective: z.string().min(10, 'Research objective is required').max(1500),
    degreeProgram: z.string().min(2, 'Degree program is required').max(150),
    focusArea: z.string().min(2, 'Focus area is required').max(150),
    targetGoal: z.string().min(2, 'Target goal is required').max(150),
    milestones: z.string().transform((val) =>
        val
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
    ),
});

export const skillSchema = z.object({
    name: z.string().min(1, 'Skill name is required').max(80),
    category: z.string().min(1, 'Category is required').max(50),
    proficiency: z.coerce.number().min(1).max(100).default(85),
    orderIndex: z.coerce.number().int().default(0),
});