'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Pencil,
    Plus,
    Trash2,
    X,
    CheckCircle2,
    AlertCircle,
    Cpu,
    Code2,
    Bot,
    Layers,
    Wrench,
    Check,
} from 'lucide-react';
import {
    addSkillAction,
    updateSkillAction,
    deleteSkillAction,
} from '@/app/skills-actions';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';

export interface SkillItem {
    id: string;
    name: string;
    category: string;
    proficiency: number;
    order_index: number;
}

interface TechnicalSkillsSectionProps {
    isAdmin: boolean;
    skills: SkillItem[];
}

const CATEGORY_META: Record<
    string,
    { label: string; icon: React.ComponentType<{ size?: number; className?: string }> }
> = {
    languages: { label: 'Programming Languages', icon: Code2 },
    ml_ai: { label: 'AI, Deep Learning & Vision', icon: Cpu },
    robotics_iot: { label: 'Robotics, ROS 2 & Embedded IoT', icon: Bot },
    frameworks: { label: 'Full-Stack & Backend Frameworks', icon: Layers },
    tools: { label: 'Databases, Cloud & Tools', icon: Wrench },
};

const CATEGORY_OPTIONS = [
    { value: 'languages', label: 'Programming Languages' },
    { value: 'ml_ai', label: 'AI, Deep Learning & Vision' },
    { value: 'robotics_iot', label: 'Robotics, ROS 2 & Embedded IoT' },
    { value: 'frameworks', label: 'Full-Stack & Backend Frameworks' },
    { value: 'tools', label: 'Databases, Cloud & Tools' },
];

export function TechnicalSkillsSection({
    isAdmin,
    skills,
}: TechnicalSkillsSectionProps) {
    const router = useRouter();
    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    // Group skills by category
    const grouped = skills.reduce<Record<string, SkillItem[]>>((acc, skill) => {
        const key = skill.category || 'tools';
        if (!acc[key]) acc[key] = [];
        acc[key].push(skill);
        return acc;
    }, {});

    const orderedCategoryKeys = [
        ...Object.keys(CATEGORY_META).filter((k) => grouped[k]?.length > 0),
        ...Object.keys(grouped).filter((k) => !CATEGORY_META[k]),
    ];

    const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        setFeedback(null);

        const form = e.currentTarget;
        const formData = new FormData(form);
        const res = await addSkillAction(formData);
        setSaving(false);

        if (res?.error) {
            setFeedback({ type: 'error', message: res.error });
            return;
        }

        form.reset();
        setFeedback({ type: 'success', message: 'Skill added!' });
        router.refresh();
    };

    const handleUpdate = async (id: string, e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        setFeedback(null);

        const formData = new FormData(e.currentTarget);
        const res = await updateSkillAction(id, formData);
        setSaving(false);

        if (res?.error) {
            setFeedback({ type: 'error', message: res.error });
            return;
        }

        setEditingId(null);
        setFeedback({ type: 'success', message: 'Skill updated!' });
        router.refresh();
    };

    const handleDelete = async (skill: SkillItem) => {
        if (!window.confirm(`Remove "${skill.name}" from Technical Skills?`)) return;
        setFeedback(null);

        const res = await deleteSkillAction(skill.id);
        if (res?.error) {
            setFeedback({ type: 'error', message: res.error });
            return;
        }

        router.refresh();
    };

    return (
        <section className="py-16 border-b border-border-subtle">
            <div className="space-y-10">
                {/* Header + Admin Trigger */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <SectionHeading
                        eyebrow="CAPABILITIES"
                        title="Technical Skills"
                        subtitle="Core languages, machine learning frameworks, robotics middleware, and full-stack deployment tools."
                        className="mb-0 sm:mb-0"
                    />

                    {isAdmin && (
                        <Button
                            type="button"
                            variant="accent"
                            size="md"
                            onClick={() => {
                                setFeedback(null);
                                setEditingId(null);
                                setModalOpen(true);
                            }}
                            className="gap-2 shrink-0"
                        >
                            <Pencil size={15} />
                            <span>Manage Skills</span>
                        </Button>
                    )}
                </div>

                {/* Categorized Skills Grid */}
                {orderedCategoryKeys.length === 0 ? (
                    <div className="p-10 bg-surface border border-border-subtle rounded-xl text-center text-sm text-secondary-text">
                        No technical skills added yet.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {orderedCategoryKeys.map((catKey) => {
                            const meta = CATEGORY_META[catKey] || {
                                label: catKey.replace(/_/g, ' ').toUpperCase(),
                                icon: Wrench,
                            };
                            const Icon = meta.icon;
                            const items = grouped[catKey] || [];

                            return (
                                <div
                                    key={catKey}
                                    className="p-6 bg-surface border border-border-subtle rounded-xl space-y-4 hover:border-accent/40 transition-colors"
                                >
                                    <div className="flex items-center gap-2.5 text-accent font-mono text-xs font-semibold uppercase tracking-wider">
                                        <Icon size={16} />
                                        <span>{meta.label}</span>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        {items.map((skill) => (
                                            <span
                                                key={skill.id}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-xs font-mono text-primary-text hover:border-accent/50 transition-colors"
                                            >
                                                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                                                <span>{skill.name}</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Admin Manage Skills Modal */}
            {isAdmin && modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
                    <div className="w-full max-w-3xl bg-surface border border-border-subtle rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        {/* Modal Header */}
                        <div className="p-5 border-b border-border-subtle flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-extrabold text-primary-text">
                                    Manage Technical Skills
                                </h2>
                                <p className="text-[11px] font-mono text-accent">
                  // ADD, EDIT, CATEGORIZE & REMOVE SKILLS ({skills.length} TOTAL)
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

                        {/* Modal Body */}
                        <div className="p-5 overflow-y-auto space-y-6">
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

                            {/* Add New Skill Form */}
                            <form
                                onSubmit={handleAdd}
                                className="p-4 rounded-xl bg-background/60 border border-border-subtle space-y-3"
                            >
                                <span className="text-xs font-mono text-accent uppercase tracking-wider flex items-center gap-1.5">
                                    <Plus size={14} /> Add New Skill
                                </span>

                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                    <div className="sm:col-span-5">
                                        <input
                                            name="name"
                                            required
                                            placeholder="Skill name (e.g. PyTorch, ROS 2)"
                                            className="w-full px-3 py-2 bg-surface border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                        />
                                    </div>

                                    <div className="sm:col-span-5">
                                        <select
                                            name="category"
                                            defaultValue="ml_ai"
                                            className="w-full px-3 py-2 bg-surface border border-border-subtle rounded-lg text-xs text-primary-text focus:border-accent focus:outline-none"
                                        >
                                            {CATEGORY_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <Button
                                            type="submit"
                                            variant="accent"
                                            size="sm"
                                            disabled={saving}
                                            className="w-full h-full"
                                        >
                                            Add
                                        </Button>
                                    </div>
                                </div>
                            </form>

                            {/* Existing Skills List (Grouped) */}
                            <div className="space-y-4">
                                {orderedCategoryKeys.map((catKey) => {
                                    const meta = CATEGORY_META[catKey] || { label: catKey };
                                    const catSkills = grouped[catKey] || [];

                                    return (
                                        <div key={catKey} className="space-y-2">
                                            <h3 className="text-xs font-mono text-secondary-text uppercase tracking-wider">
                                                {meta.label} ({catSkills.length})
                                            </h3>

                                            <div className="space-y-1.5">
                                                {catSkills.map((skill) =>
                                                    editingId === skill.id ? (
                                                        <form
                                                            key={skill.id}
                                                            onSubmit={(e) => handleUpdate(skill.id, e)}
                                                            className="p-2.5 rounded-lg bg-background border border-accent/40 flex flex-col sm:flex-row items-center gap-2"
                                                        >
                                                            <input
                                                                name="name"
                                                                required
                                                                defaultValue={skill.name}
                                                                className="flex-1 w-full px-2.5 py-1.5 bg-surface border border-border-subtle rounded text-xs text-primary-text"
                                                            />
                                                            <select
                                                                name="category"
                                                                defaultValue={skill.category}
                                                                className="w-full sm:w-52 px-2.5 py-1.5 bg-surface border border-border-subtle rounded text-xs text-primary-text"
                                                            >
                                                                {CATEGORY_OPTIONS.map((opt) => (
                                                                    <option key={opt.value} value={opt.value}>
                                                                        {opt.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <div className="flex items-center gap-1 self-end sm:self-auto">
                                                                <button
                                                                    type="submit"
                                                                    disabled={saving}
                                                                    className="p-1.5 rounded bg-accent text-accent-foreground"
                                                                    title="Save"
                                                                >
                                                                    <Check size={13} />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingId(null)}
                                                                    className="p-1.5 rounded bg-surface border border-border-subtle text-secondary-text"
                                                                    title="Cancel"
                                                                >
                                                                    <X size={13} />
                                                                </button>
                                                            </div>
                                                        </form>
                                                    ) : (
                                                        <div
                                                            key={skill.id}
                                                            className="px-3 py-2 rounded-lg bg-background/60 border border-border-subtle flex items-center justify-between gap-2"
                                                        >
                                                            <span className="text-xs font-mono text-primary-text">
                                                                {skill.name}
                                                            </span>
                                                            <div className="flex items-center gap-1.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingId(skill.id)}
                                                                    title="Edit Skill"
                                                                    className="p-1.5 rounded bg-surface border border-border-subtle text-secondary-text hover:text-accent"
                                                                >
                                                                    <Pencil size={12} />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDelete(skill)}
                                                                    title="Delete Skill"
                                                                    className="p-1.5 rounded bg-surface border border-border-subtle text-secondary-text hover:text-red-400"
                                                                >
                                                                    <Trash2 size={12} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}