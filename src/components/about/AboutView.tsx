'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Download,
    GraduationCap,
    Award,
    Target,
    Pencil,
    X,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import { updateAboutAction } from '@/app/about/actions';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';

export interface AboutData {
    subtitle: string;
    bio_paragraphs: string;
    research_objective: string;
    degree_program: string;
    focus_area: string;
    target_goal: string;
    milestones: string[];
}

interface AboutViewProps {
    isAdmin: boolean;
    data: AboutData;
    activeCvUrl?: string | null;
}

export function AboutView({ isAdmin, data, activeCvUrl }: AboutViewProps) {
    const router = useRouter();
    const [modalOpen, setModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    const paragraphs = data.bio_paragraphs
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        setFeedback(null);

        const formData = new FormData(e.currentTarget);
        const res = await updateAboutAction(formData);
        setSaving(false);

        if (res?.error) {
            setFeedback({ type: 'error', message: res.error });
            return;
        }

        setFeedback({ type: 'success', message: 'About page updated!' });
        router.refresh();
        setTimeout(() => {
            setModalOpen(false);
        }, 900);
    };

    return (
        <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <SectionHeading
                    eyebrow="BIOGRAPHY"
                    title="About Me"
                    subtitle={data.subtitle}
                    className="mb-0 sm:mb-0"
                />

                {isAdmin && (
                    <Button
                        type="button"
                        variant="accent"
                        size="md"
                        onClick={() => {
                            setFeedback(null);
                            setModalOpen(true);
                        }}
                        className="gap-2 shrink-0"
                    >
                        <Pencil size={15} />
                        <span>Edit About</span>
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Column: Biography & Research Objective */}
                <div className="lg:col-span-8 space-y-6 text-sm sm:text-base text-secondary-text leading-relaxed">
                    {paragraphs.map((para, idx) => (
                        <p key={idx} className="whitespace-pre-line">
                            {para}
                        </p>
                    ))}

                    <div className="p-6 bg-surface border border-border-subtle rounded-xl space-y-3">
                        <div className="flex items-center gap-2 text-accent font-mono text-xs font-bold">
                            <Target size={16} />
                            <span>RESEARCH OBJECTIVE</span>
                        </div>
                        <p className="text-xs sm:text-sm text-primary-text font-medium leading-relaxed">
                            {data.research_objective}
                        </p>
                    </div>

                    <div className="pt-4 flex flex-wrap items-center gap-4">
                        {activeCvUrl ? (
                            <a href={activeCvUrl} target="_blank" rel="noopener noreferrer">
                                <Button variant="accent" size="md" className="gap-2">
                                    <Download size={16} />
                                    <span>Download Full Academic CV</span>
                                </Button>
                            </a>
                        ) : (
                            <Link href="/">
                                <Button variant="accent" size="md" className="gap-2">
                                    <Download size={16} />
                                    <span>View Academic CV</span>
                                </Button>
                            </Link>
                        )}

                        <Link href="/contact">
                            <Button variant="outline" size="md">
                                Get in Touch
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Right Column: Academic Status & Milestones */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="p-6 bg-surface border border-border-subtle rounded-xl space-y-4">
                        <h3 className="font-mono text-xs uppercase tracking-wider text-accent font-semibold flex items-center gap-2">
                            <GraduationCap size={16} />
                            <span>Academic Status</span>
                        </h3>
                        <div className="space-y-3 text-xs">
                            <div>
                                <p className="text-secondary-text">Degree Program</p>
                                <p className="font-semibold text-primary-text">{data.degree_program}</p>
                            </div>
                            <div>
                                <p className="text-secondary-text">Focus Area</p>
                                <p className="font-semibold text-primary-text">{data.focus_area}</p>
                            </div>
                            <div>
                                <p className="text-secondary-text">Target Goal</p>
                                <p className="font-semibold text-accent">{data.target_goal}</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-surface border border-border-subtle rounded-xl space-y-4">
                        <h3 className="font-mono text-xs uppercase tracking-wider text-accent font-semibold flex items-center gap-2">
                            <Award size={16} />
                            <span>Key Milestones</span>
                        </h3>
                        <ul className="space-y-2 text-xs text-secondary-text">
                            {data.milestones.map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                    <span className="text-accent">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Admin Inline Edit Modal */}
            {isAdmin && modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
                    <div className="w-full max-w-3xl bg-surface border border-border-subtle rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-5 border-b border-border-subtle flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-extrabold text-primary-text">Edit About Page</h2>
                                <p className="text-[11px] font-mono text-accent">
                  // UPDATE BIOGRAPHY, RESEARCH OBJECTIVE, STATUS & MILESTONES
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

                        <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4">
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
                                <label className="text-xs font-mono text-secondary-text">Header Subtitle *</label>
                                <input
                                    name="subtitle"
                                    required
                                    defaultValue={data.subtitle}
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-mono text-secondary-text">
                                    Biography Paragraphs * (Separate paragraphs with a blank line)
                                </label>
                                <textarea
                                    name="bioParagraphs"
                                    rows={6}
                                    required
                                    defaultValue={data.bio_paragraphs}
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none leading-relaxed"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-mono text-secondary-text">
                                    Research Objective *
                                </label>
                                <textarea
                                    name="researchObjective"
                                    rows={3}
                                    required
                                    defaultValue={data.research_objective}
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">Degree Program *</label>
                                    <input
                                        name="degreeProgram"
                                        required
                                        defaultValue={data.degree_program}
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">Focus Area *</label>
                                    <input
                                        name="focusArea"
                                        required
                                        defaultValue={data.focus_area}
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-mono text-secondary-text">Target Goal *</label>
                                    <input
                                        name="targetGoal"
                                        required
                                        defaultValue={data.target_goal}
                                        className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-mono text-secondary-text">
                                    Key Milestones (One milestone per line)
                                </label>
                                <textarea
                                    name="milestones"
                                    rows={4}
                                    defaultValue={data.milestones.join('\n')}
                                    className="w-full px-3 py-2 bg-background border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-subtle">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setModalOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" variant="accent" size="sm" disabled={saving}>
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}