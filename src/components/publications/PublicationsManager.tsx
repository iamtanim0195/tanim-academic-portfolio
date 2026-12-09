'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus,
    Pencil,
    Trash2,
    X,
    BookOpen,
    ExternalLink,
    FileText,
    Code2,
    Upload,
    CheckCircle2,
    AlertCircle,
    Quote,
    Check,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
    createPublicationAction,
    updatePublicationAction,
    deletePublicationAction,
} from '@/app/publications/actions';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/admin/StatusBadge';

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

function formatAuthors(authors: string[] | string): string {
    return Array.isArray(authors) ? authors.join(', ') : authors || '';
}

interface PublicationsManagerProps {
    isAdmin: boolean;
    publications: PublicationItem[];
    autoOpenNew?: boolean;
}

const TYPE_LABELS: Record<string, string> = {
    journal: 'Journal Article',
    conference: 'Conference Paper',
    workshop: 'Workshop Paper',
    preprint: 'Preprint / Manuscript',
};

export function PublicationsManager({
    isAdmin,
    publications,
    autoOpenNew = false,
}: PublicationsManagerProps) {
    const router = useRouter();
    const [modalOpen, setModalOpen] = useState(isAdmin && autoOpenNew);
    const [editingItem, setEditingItem] = useState<PublicationItem | null>(null);
    const [pdfUrlInput, setPdfUrlInput] = useState('');
    const [uploadingPdf, setUploadingPdf] = useState(false);
    const [saving, setSaving] = useState(false);
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    const openAddModal = () => {
        setEditingItem(null);
        setPdfUrlInput('');
        setFeedback(null);
        setModalOpen(true);
    };

    const openEditModal = (pub: PublicationItem) => {
        setEditingItem(pub);
        setPdfUrlInput(pub.pdf_url || '');
        setFeedback(null);
        setModalOpen(true);
    };

    const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingPdf(true);
        setFeedback(null);

        try {
            const supabase = createClient();
            const path = `papers/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.pdf`;

            const { error } = await supabase.storage
                .from('portfolio-media')
                .upload(path, file);

            if (error) throw error;

            const { data } = supabase.storage.from('portfolio-media').getPublicUrl(path);
            setPdfUrlInput(data.publicUrl);
            setFeedback({ type: 'success', message: 'Paper PDF uploaded!' });
        } catch (err: unknown) {
            setFeedback({
                type: 'error',
                message: err instanceof Error ? err.message : 'PDF upload failed',
            });
        } finally {
            setUploadingPdf(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        setFeedback(null);

        const formData = new FormData(e.currentTarget);
        const res = editingItem
            ? await updatePublicationAction(editingItem.id, formData)
            : await createPublicationAction(formData);

        setSaving(false);

        if (res?.error) {
            setFeedback({ type: 'error', message: res.error });
            return;
        }

        setFeedback({
            type: 'success',
            message: editingItem ? 'Publication updated!' : 'Publication added!',
        });

        router.refresh();
        setTimeout(() => {
            setModalOpen(false);
        }, 800);
    };

    const handleDelete = async (pub: PublicationItem) => {
        if (!window.confirm(`Delete "${pub.title}"?`)) return;
        const res = await deletePublicationAction(pub.id);
        if (res?.error) {
            alert(`Delete failed: ${res.error}`);
            return;
        }
        router.refresh();
    };

    const handleCopyBibtex = (pub: PublicationItem) => {
        const key = `tanim${pub.year}${pub.title.split(' ')[0]?.toLowerCase().replace(/[^a-z]/g, '') || 'paper'}`;
        const bib = `@article{${key},\n  title={${pub.title}},\n  author={${formatAuthors(pub.authors)}},\n  journal={${pub.venue}},\n  year={${pub.year}}\n}`;
        navigator.clipboard.writeText(bib);
        setCopiedId(pub.id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="space-y-8">
            {/* Admin Top Action Bar */}
            {isAdmin && (
                <div className="flex justify-end">
                    <Button variant="accent" size="md" onClick={openAddModal} className="gap-2">
                        <Plus size={16} />
                        <span>Add Publication</span>
                    </Button>
                </div>
            )}

            {/* Empty State */}
            {publications.length === 0 ? (
                <div className="p-12 bg-surface border border-border-subtle rounded-2xl text-center space-y-3">
                    <BookOpen size={36} className="text-accent mx-auto opacity-80" />
                    <p className="text-sm text-secondary-text">No publications listed yet.</p>
                    {isAdmin && (
                        <Button variant="outline" size="sm" onClick={openAddModal} className="gap-2">
                            <Plus size={14} /> Add Your First Paper
                        </Button>
                    )}
                </div>
            ) : (
                /* Publications List */
                <div className="space-y-5">
                    {publications.map((pub) => (
                        <article
                            key={pub.id}
                            className="p-6 bg-surface border border-border-subtle rounded-2xl space-y-4 hover:border-accent/40 transition-colors"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-accent/10 text-accent border border-accent/30">
                                        {TYPE_LABELS[pub.publication_type] || pub.publication_type}
                                    </span>
                                    <span className="text-xs font-mono text-secondary-text">{pub.year}</span>
                                </div>

                                {isAdmin && (
                                    <div className="flex items-center gap-2">
                                        <StatusBadge published={pub.published} />
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(pub)}
                                            title="Edit Publication"
                                            className="p-1.5 rounded-lg bg-background border border-border-subtle text-secondary-text hover:text-accent"
                                        >
                                            <Pencil size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(pub)}
                                            title="Delete Publication"
                                            className="p-1.5 rounded-lg bg-background border border-border-subtle text-secondary-text hover:text-red-400"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <h2 className="text-lg sm:text-xl font-bold text-primary-text leading-snug">
                                    {pub.title}
                                </h2>
                                <p className="text-xs sm:text-sm text-secondary-text">
                                    {formatAuthors(pub.authors)}
                                </p>
                                <p className="text-xs font-mono text-accent">{pub.venue}</p>
                            </div>

                            {pub.abstract && (
                                <p className="text-xs sm:text-sm text-secondary-text leading-relaxed bg-background/50 p-4 rounded-xl border border-border-subtle">
                                    {pub.abstract}
                                </p>
                            )}

                            {/* Action Links & BibTeX */}
                            <div className="pt-2 flex flex-wrap items-center gap-2.5">
                                {pub.doi_url && (
                                    <a
                                        href={pub.doi_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-xs font-mono text-primary-text hover:border-accent/50 hover:text-accent transition-colors"
                                    >
                                        <ExternalLink size={12} /> DOI / Publisher
                                    </a>
                                )}

                                {pub.pdf_url && (
                                    <a
                                        href={pub.pdf_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-xs font-mono text-primary-text hover:border-accent/50 hover:text-accent transition-colors"
                                    >
                                        <FileText size={12} /> PDF Preprint
                                    </a>
                                )}

                                {pub.code_url && (
                                    <a
                                        href={pub.code_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-xs font-mono text-primary-text hover:border-accent/50 hover:text-accent transition-colors"
                                    >
                                        <Code2 size={12} /> Code / Dataset
                                    </a>
                                )}

                                <button
                                    type="button"
                                    onClick={() => handleCopyBibtex(pub)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-xs font-mono text-secondary-text hover:text-accent transition-colors"
                                >
                                    {copiedId === pub.id ? <Check size={12} /> : <Quote size={12} />}
                                    <span>{copiedId === pub.id ? 'BibTeX Copied' : 'Cite (BibTeX)'}</span>
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Admin Add / Edit Publication Modal */}
            {isAdmin && modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
                    <div className="w-full max-w-2xl bg-surface border border-border-subtle rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-5 border-b border-border-subtle flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-extrabold text-primary-text">
                                    {editingItem ? 'Edit Publication' : 'Add New Publication'}
                                </h2>
                                <p className="text-[11px] font-mono text-accent">
                  // JOURNAL ARTICLES, CONFERENCE PAPERS & PREPRINTS
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                aria-label="Close modal"
                                className="p-2 rounded-lg text-secondary-text hover:text-primary-text hover:bg-background"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
                            {feedback && (
                                <div
                                    className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${feedback.type === 'success'
                                            ? 'bg-accent/10 border-accent/40 text-accent'
                                            : 'bg-red-900/20 border-red-500/40 text-red-400'
                                        }`}
                                >
                                    {feedback.type === 'success' ? (
                                        <CheckCircle2 size={16} />
                                    ) : (
                                        <AlertCircle size={16} />
                                    )}
                                    <span>{feedback.message}</span>
                                </div>
                            )}

                            <div className="space-y-1">
                                <label className="text-xs font-mono text-secondary-text">Paper Title *</label>
                                <input
                                    name="title"
                                    required
                                    defaultValue={editingItem?.title || ''}
                                    placeholder="e.g. IoT-enabled digital twin model for real-time agricultural field monitoring"
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-mono text-secondary-text">
                                    Authors * (Comma-separated)
                                </label>
                                <input
                                    name="authors"
                                    required
                                    defaultValue={editingItem ? formatAuthors(editingItem.authors) : ''}
                                    placeholder="e.g. Md. Sahadat Hossen Tanim, Fahima Hossain"
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-6 space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">
                                        Journal / Conference Venue *
                                    </label>
                                    <input
                                        name="venue"
                                        required
                                        defaultValue={editingItem?.venue || ''}
                                        placeholder="e.g. Journal of Future Sustainability / IEEE ICCAS"
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>

                                <div className="sm:col-span-3 space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">Year *</label>
                                    <input
                                        name="year"
                                        type="number"
                                        required
                                        defaultValue={editingItem?.year || 2026}
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>

                                <div className="sm:col-span-3 space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">Type *</label>
                                    <select
                                        name="publicationType"
                                        defaultValue={editingItem?.publication_type || 'journal'}
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    >
                                        <option value="journal">Journal</option>
                                        <option value="conference">Conference</option>
                                        <option value="workshop">Workshop</option>
                                        <option value="preprint">Preprint</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-mono text-secondary-text">Abstract (Optional)</label>
                                <textarea
                                    name="abstract"
                                    rows={3}
                                    defaultValue={editingItem?.abstract || ''}
                                    placeholder="Brief summary of methodology and key findings..."
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">
                                        DOI / Publisher URL
                                    </label>
                                    <input
                                        name="doiUrl"
                                        type="url"
                                        defaultValue={editingItem?.doi_url || ''}
                                        placeholder="https://doi.org/10.5267/..."
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">
                                        Code / Dataset URL
                                    </label>
                                    <input
                                        name="codeUrl"
                                        type="url"
                                        defaultValue={editingItem?.code_url || ''}
                                        placeholder="https://github.com/..."
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5 p-3 rounded-xl bg-background/60 border border-border-subtle">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-mono text-secondary-text">
                                        PDF Preprint URL (or Upload PDF)
                                    </label>
                                    <label className="inline-flex items-center gap-1 text-[11px] font-mono text-accent cursor-pointer hover:underline">
                                        <Upload size={11} />
                                        <span>{uploadingPdf ? 'Uploading...' : 'Upload PDF'}</span>
                                        <input
                                            type="file"
                                            accept="application/pdf"
                                            onChange={handlePdfUpload}
                                            disabled={uploadingPdf}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                                <input
                                    name="pdfUrl"
                                    type="url"
                                    value={pdfUrlInput}
                                    onChange={(e) => setPdfUrlInput(e.target.value)}
                                    placeholder="https://..."
                                    className="w-full px-3 py-2 bg-surface border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                                <label className="flex items-center gap-2 text-xs text-primary-text cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="published"
                                        defaultChecked={editingItem ? editingItem.published : true}
                                        className="accent-[#C4F269]"
                                    />
                                    <span>Published (Visible to Public)</span>
                                </label>

                                <div className="flex items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setModalOpen(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="accent"
                                        size="sm"
                                        disabled={saving || uploadingPdf}
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : editingItem
                                                ? 'Save Changes'
                                                : 'Publish Paper'}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}