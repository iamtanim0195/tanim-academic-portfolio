'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Plus,
    Pencil,
    Trash2,
    X,
    Upload,
    Link as LinkIcon,
    FolderOpen,
    CheckCircle2,
    AlertCircle,
    Award,
    ExternalLink,
    Maximize2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
    createCertificationAction,
    updateCertificationAction,
    deleteCertificationAction,
} from '@/app/certifications/actions';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/admin/StatusBadge';

export interface CertificationItem {
    id: string;
    title: string;
    image_url: string;
    issuer?: string | null;
    issued_date?: string | null;
    credential_url?: string | null;
    published: boolean;
    created_at: string;
}

export interface MediaLibraryImage {
    id: string;
    title: string;
    url: string;
    source: string;
}

interface CertificationsManagerProps {
    isAdmin: boolean;
    certifications: CertificationItem[];
    libraryImages: MediaLibraryImage[];
}

export function CertificationsManager({
    isAdmin,
    certifications,
    libraryImages,
}: CertificationsManagerProps) {
    const router = useRouter();

    // Lightbox preview for any visitor
    const [lightboxCert, setLightboxCert] = useState<CertificationItem | null>(null);

    // Admin modal state (used for both Add and Edit)
    const [modalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<CertificationItem | null>(null);
    const [sourceMode, setSourceMode] = useState<'upload' | 'link' | 'library'>('upload');

    const [titleInput, setTitleInput] = useState('');
    const [imageUrlInput, setImageUrlInput] = useState('');
    const [issuerInput, setIssuerInput] = useState('');
    const [dateInput, setDateInput] = useState('');
    const [credentialUrlInput, setCredentialUrlInput] = useState('');
    const [publishedInput, setPublishedInput] = useState(true);

    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    const openAddModal = () => {
        setEditingItem(null);
        setTitleInput('');
        setImageUrlInput('');
        setIssuerInput('');
        setDateInput('');
        setCredentialUrlInput('');
        setPublishedInput(true);
        setSourceMode('upload');
        setFeedback(null);
        setModalOpen(true);
    };

    const openEditModal = (cert: CertificationItem) => {
        setEditingItem(cert);
        setTitleInput(cert.title);
        setImageUrlInput(cert.image_url);
        setIssuerInput(cert.issuer || '');
        setDateInput(cert.issued_date || '');
        setCredentialUrlInput(cert.credential_url || '');
        setPublishedInput(cert.published);
        setSourceMode('link');
        setFeedback(null);
        setModalOpen(true);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setFeedback(null);

        try {
            const supabase = createClient();
            const ext = file.name.split('.').pop();
            const path = `certifications/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

            const { error } = await supabase.storage
                .from('portfolio-media')
                .upload(path, file);

            if (error) throw error;

            const { data } = supabase.storage.from('portfolio-media').getPublicUrl(path);
            setImageUrlInput(data.publicUrl);
            if (!titleInput) {
                setTitleInput(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
            }
            setFeedback({
                type: 'success',
                message: 'Certificate image uploaded! Click "Save Certificate" below.',
            });
        } catch (err: unknown) {
            setFeedback({
                type: 'error',
                message: err instanceof Error ? err.message : 'Image upload failed',
            });
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        setFeedback(null);

        const formData = new FormData(e.currentTarget);
        const res = editingItem
            ? await updateCertificationAction(editingItem.id, formData)
            : await createCertificationAction(formData);

        setSaving(false);

        if (res?.error) {
            setFeedback({ type: 'error', message: res.error });
            return;
        }

        setFeedback({
            type: 'success',
            message: editingItem ? 'Certification updated!' : 'Certification added!',
        });

        router.refresh();
        setTimeout(() => {
            setModalOpen(false);
        }, 800);
    };

    const handleDelete = async (cert: CertificationItem) => {
        if (!window.confirm(`Delete "${cert.title}"?`)) return;
        const res = await deleteCertificationAction(cert.id);
        if (res?.error) {
            alert(`Delete failed: ${res.error}`);
            return;
        }
        router.refresh();
    };

    return (
        <div className="space-y-8">
            {/* Admin Top Action Bar */}
            {isAdmin && (
                <div className="flex justify-end">
                    <Button variant="accent" size="md" onClick={openAddModal} className="gap-2">
                        <Plus size={16} />
                        <span>Add Certification</span>
                    </Button>
                </div>
            )}

            {/* Empty State */}
            {certifications.length === 0 ? (
                <div className="p-12 bg-surface border border-border-subtle rounded-2xl text-center space-y-3">
                    <Award size={36} className="text-accent mx-auto opacity-80" />
                    <p className="text-sm text-secondary-text">No certifications published yet.</p>
                    {isAdmin && (
                        <Button variant="outline" size="sm" onClick={openAddModal} className="gap-2">
                            <Plus size={14} /> Add Your First Certificate
                        </Button>
                    )}
                </div>
            ) : (
                /* Certificate Image Gallery Grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {certifications.map((cert) => (
                        <article
                            key={cert.id}
                            className="bg-surface border border-border-subtle rounded-2xl overflow-hidden flex flex-col justify-between hover:border-accent/40 transition-colors group"
                        >
                            <div>
                                {/* Certificate Image Preview */}
                                <div
                                    onClick={() => setLightboxCert(cert)}
                                    className="relative aspect-[4/3] bg-background border-b border-border-subtle overflow-hidden cursor-pointer"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={cert.image_url}
                                        alt={cert.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />

                                    <div className="absolute inset-0 bg-background/0 group-hover:bg-background/30 transition-colors flex items-center justify-center">
                                        <span className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 rounded-full bg-background/90 border border-border-subtle text-xs font-mono text-accent inline-flex items-center gap-1.5 shadow">
                                            <Maximize2 size={12} /> View Full
                                        </span>
                                    </div>
                                </div>

                                {/* Title & Optional Metadata */}
                                <div className="p-5 space-y-2">
                                    {isAdmin && (
                                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-subtle">
                                            <StatusBadge published={cert.published} />
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(cert)}
                                                    title="Edit Certification"
                                                    className="p-1.5 rounded-lg bg-background border border-border-subtle text-secondary-text hover:text-accent transition-colors"
                                                >
                                                    <Pencil size={13} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(cert)}
                                                    title="Delete Certification"
                                                    className="p-1.5 rounded-lg bg-background border border-border-subtle text-secondary-text hover:text-red-400 transition-colors"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <h2 className="text-base font-bold text-primary-text leading-snug">
                                        {cert.title}
                                    </h2>

                                    {(cert.issuer || cert.issued_date) && (
                                        <p className="text-xs font-mono text-secondary-text">
                                            {cert.issuer}
                                            {cert.issuer && cert.issued_date ? ' • ' : ''}
                                            {cert.issued_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Optional Verify Link Footer */}
                            {cert.credential_url && (
                                <div className="px-5 py-3 bg-background/40 border-t border-border-subtle">
                                    <a
                                        href={cert.credential_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-mono text-accent hover:underline"
                                    >
                                        <ExternalLink size={12} /> Verify Credential
                                    </a>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}

            {/* Fullscreen Lightbox Modal for Visitors */}
            {lightboxCert && (
                <div
                    onClick={() => setLightboxCert(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/90 backdrop-blur-md"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="max-w-4xl w-full bg-surface border border-border-subtle rounded-2xl overflow-hidden shadow-2xl"
                    >
                        <div className="p-4 border-b border-border-subtle flex items-center justify-between gap-4">
                            <div>
                                <h3 className="text-sm sm:text-base font-bold text-primary-text">
                                    {lightboxCert.title}
                                </h3>
                                {(lightboxCert.issuer || lightboxCert.issued_date) && (
                                    <p className="text-xs font-mono text-accent">
                                        {lightboxCert.issuer}
                                        {lightboxCert.issuer && lightboxCert.issued_date ? ' • ' : ''}
                                        {lightboxCert.issued_date}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => setLightboxCert(null)}
                                aria-label="Close preview"
                                className="p-2 rounded-lg text-secondary-text hover:text-primary-text hover:bg-background"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div className="p-4 bg-background flex items-center justify-center max-h-[80vh] overflow-auto">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={lightboxCert.image_url}
                                alt={lightboxCert.title}
                                className="max-h-[74vh] w-auto object-contain rounded-lg"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Add / Edit Certification Modal */}
            {isAdmin && modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
                    <div className="w-full max-w-2xl bg-surface border border-border-subtle rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-5 border-b border-border-subtle flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-extrabold text-primary-text">
                                    {editingItem ? 'Edit Certification' : 'Add New Certification'}
                                </h2>
                                <p className="text-[11px] font-mono text-accent">
                  // UPLOAD IMAGE, EXTERNAL LINK, OR CHOOSE FROM MEDIA LIBRARY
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

                        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5">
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

                            {/* Title */}
                            <div className="space-y-1">
                                <label className="text-xs font-mono text-secondary-text">
                                    Certificate Title *
                                </label>
                                <input
                                    name="title"
                                    required
                                    value={titleInput}
                                    onChange={(e) => setTitleInput(e.target.value)}
                                    placeholder="e.g. IEEE ICCAS 2026 Paper Presentation Certificate"
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-sm text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            {/* Image Source Mode Switcher */}
                            <div className="space-y-3 p-4 rounded-xl bg-background/60 border border-border-subtle">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-mono text-secondary-text">
                                        Certificate Image *
                                    </span>

                                    <div className="inline-flex rounded-lg bg-surface border border-border-subtle p-0.5 text-[11px] font-mono">
                                        <button
                                            type="button"
                                            onClick={() => setSourceMode('upload')}
                                            className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${sourceMode === 'upload'
                                                    ? 'bg-accent text-accent-foreground font-semibold'
                                                    : 'text-secondary-text'
                                                }`}
                                        >
                                            <Upload size={11} /> Upload
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSourceMode('link')}
                                            className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${sourceMode === 'link'
                                                    ? 'bg-accent text-accent-foreground font-semibold'
                                                    : 'text-secondary-text'
                                                }`}
                                        >
                                            <LinkIcon size={11} /> External URL
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSourceMode('library')}
                                            className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${sourceMode === 'library'
                                                    ? 'bg-accent text-accent-foreground font-semibold'
                                                    : 'text-secondary-text'
                                                }`}
                                        >
                                            <FolderOpen size={11} /> Media Library
                                        </button>
                                    </div>
                                </div>

                                {/* Option 1: Upload File */}
                                {sourceMode === 'upload' && (
                                    <div className="space-y-1.5">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileUpload}
                                            disabled={uploading}
                                            className="w-full px-3 py-1.5 bg-surface border border-border-subtle rounded-lg text-xs text-secondary-text file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-mono file:bg-accent/10 file:text-accent"
                                        />
                                        {uploading && (
                                            <p className="text-[11px] font-mono text-accent">
                                                Uploading certificate image...
                                            </p>
                                        )}
                                        <input type="hidden" name="imageUrl" value={imageUrlInput} />
                                    </div>
                                )}

                                {/* Option 2: External URL */}
                                {sourceMode === 'link' && (
                                    <div>
                                        <input
                                            name="imageUrl"
                                            type="url"
                                            required
                                            value={imageUrlInput}
                                            onChange={(e) => setImageUrlInput(e.target.value)}
                                            placeholder="https://example.com/certificate.png"
                                            className="w-full px-3 py-2 bg-surface border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                        />
                                    </div>
                                )}

                                {/* Option 3: Choose from Media Library */}
                                {sourceMode === 'library' && (
                                    <div className="space-y-2">
                                        {libraryImages.length === 0 ? (
                                            <p className="p-3 bg-surface rounded-lg text-xs text-secondary-text text-center">
                                                No images found in Media Library yet.
                                            </p>
                                        ) : (
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
                                                {libraryImages.map((img) => (
                                                    <button
                                                        key={img.id}
                                                        type="button"
                                                        onClick={() => {
                                                            setImageUrlInput(img.url);
                                                            if (!titleInput) setTitleInput(img.title);
                                                        }}
                                                        className={`p-2 rounded-lg border text-left transition-all ${imageUrlInput === img.url
                                                                ? 'border-accent bg-accent/10'
                                                                : 'border-border-subtle bg-surface hover:border-accent/40'
                                                            }`}
                                                    >
                                                        <div className="h-16 rounded overflow-hidden bg-background mb-1">
                                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                                            <img
                                                                src={img.url}
                                                                alt={img.title}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                        <p className="text-[11px] font-semibold text-primary-text truncate">
                                                            {img.title}
                                                        </p>
                                                        <span className="text-[9px] font-mono text-accent">
                                                            {img.source}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                        <input type="hidden" name="imageUrl" value={imageUrlInput} />
                                    </div>
                                )}

                                {/* Live Image Preview */}
                                {imageUrlInput && (
                                    <div className="pt-2">
                                        <span className="text-[10px] font-mono text-secondary-text block mb-1">
                                            Preview:
                                        </span>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={imageUrlInput}
                                            alt="Selected certificate preview"
                                            className="max-h-40 rounded-lg border border-border-subtle object-contain bg-surface"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Optional Metadata (Issuer, Date, Verify URL) */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">
                                        Issuing Org (Optional)
                                    </label>
                                    <input
                                        name="issuer"
                                        value={issuerInput}
                                        onChange={(e) => setIssuerInput(e.target.value)}
                                        placeholder="e.g. IEEE / Coursera"
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">
                                        Date / Year (Optional)
                                    </label>
                                    <input
                                        name="issuedDate"
                                        value={dateInput}
                                        onChange={(e) => setDateInput(e.target.value)}
                                        placeholder="e.g. July 2026"
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">
                                        Credential URL (Optional)
                                    </label>
                                    <input
                                        name="credentialUrl"
                                        type="url"
                                        value={credentialUrlInput}
                                        onChange={(e) => setCredentialUrlInput(e.target.value)}
                                        placeholder="https://..."
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
                                <label className="flex items-center gap-2 text-xs text-primary-text cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="published"
                                        checked={publishedInput}
                                        onChange={(e) => setPublishedInput(e.target.checked)}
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
                                        disabled={saving || uploading || !imageUrlInput}
                                    >
                                        {saving
                                            ? 'Saving...'
                                            : editingItem
                                                ? 'Save Changes'
                                                : 'Add Certificate'}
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