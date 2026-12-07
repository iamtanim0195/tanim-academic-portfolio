import React, { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/auth';
import {
    FolderKanban,
    BookOpen,
    Activity,
    Award,
    FileText,
    Image as ImageIcon,
    MessageSquare,
    Plus,
    ExternalLink,
    Pencil,
    UserCircle,
    Film,
    ArrowUpRight,
} from 'lucide-react';

function AdminDashboardSkeleton() {
    return (
        <div className="space-y-8 max-w-6xl animate-pulse">
            <div className="h-10 w-64 bg-surface rounded-lg" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((n) => (
                    <div
                        key={n}
                        className="h-40 bg-surface border border-border-subtle rounded-xl"
                    />
                ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                    <div
                        key={n}
                        className="h-24 bg-surface border border-border-subtle rounded-xl"
                    />
                ))}
            </div>
        </div>
    );
}

async function AdminDashboardContent() {
    await connection();

    const admin = await isAdminUser();
    if (!admin) {
        redirect('/admin/login');
    }

    const supabase = await createServerSupabaseClient();

    const [
        { data: projects },
        { data: publications },
        { data: activities },
        { data: certifications },
        { data: cvLinks },
        { data: heroAvatars },
        { data: heroBgs },
        { data: mediaAssets },
        { data: comments },
    ] = await Promise.all([
        supabase
            .from('projects')
            .select('id, title, slug, published, created_at')
            .order('created_at', { ascending: false }),
        supabase
            .from('publications')
            .select('id, title, published, created_at')
            .order('created_at', { ascending: false }),
        supabase
            .from('activities')
            .select('id, title, summary, published, likes_count, published_at')
            .order('published_at', { ascending: false }),
        supabase
            .from('certifications')
            .select('id, title, published, created_at')
            .order('created_at', { ascending: false }),
        supabase.from('cv_links').select('id, label, is_active'),
        supabase.from('hero_media_items').select('id, label, is_active'),
        supabase.from('hero_bg_media').select('id'),
        supabase.from('media_assets').select('id'),
        supabase
            .from('activity_comments')
            .select('id, author_name, content, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
    ]);

    const activeCv = (cvLinks || []).find((c) => c.is_active);
    const activeAvatar = (heroAvatars || []).find((a) => a.is_active);

    const stats = [
        {
            title: 'Projects',
            count: projects?.length || 0,
            sub: `${(projects || []).filter((p) => p.published).length} Published`,
            href: '/projects',
            newHref: '/admin/projects/new',
            icon: FolderKanban,
        },
        {
            title: 'Publications',
            count: publications?.length || 0,
            sub: `${(publications || []).filter((p) => p.published).length} Published`,
            href: '/publications',
            newHref: '/admin/publications/new',
            icon: BookOpen,
        },
        {
            title: 'Certifications',
            count: certifications?.length || 0,
            sub: `${(certifications || []).filter((c) => c.published).length} Published`,
            href: '/certifications',
            newHref: '/certifications',
            icon: Award,
        },
        {
            title: 'Feed Posts',
            count: activities?.length || 0,
            sub: `${comments?.length || 0} Recent Comments`,
            href: '/feed',
            newHref: '/feed',
            icon: Activity,
        },
    ];

    const quickManageModules = [
        {
            title: 'Central Media & Links Hub',
            desc: `${(mediaAssets?.length || 0) + (heroAvatars?.length || 0) + (heroBgs?.length || 0)} total stored files & links`,
            href: '/admin/media',
            actionLabel: 'Open Media Hub',
            icon: ImageIcon,
        },
        {
            title: 'Active CV Version',
            desc: activeCv ? `Active: ${activeCv.label}` : 'No active CV selected yet',
            href: '/',
            actionLabel: 'Manage on Home',
            icon: FileText,
        },
        {
            title: 'Hero Profile Photo / Video',
            desc: activeAvatar ? `Active: ${activeAvatar.label}` : 'Using default lab icon',
            href: '/',
            actionLabel: 'Edit Avatar',
            icon: UserCircle,
        },
        {
            title: 'Hero Background Loop',
            desc: `${heroBgs?.length || 0} items in background playlist`,
            href: '/',
            actionLabel: 'Edit Playlist',
            icon: Film,
        },
    ];

    return (
        <div className="space-y-10 max-w-6xl">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text">
                        Admin Command Center
                    </h1>
                    <p className="text-xs font-mono text-accent mt-1">
            // LIVE DATABASE METRICS & QUICK CONTENT CONTROLS
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/admin/projects/new"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-accent-foreground text-xs font-mono font-semibold hover:bg-accent/90 transition-colors"
                    >
                        <Plus size={14} /> New Project
                    </Link>
                    <Link
                        href="/admin/publications/new"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-border-subtle text-primary-text hover:border-accent/50 text-xs font-mono transition-colors"
                    >
                        <Plus size={14} /> New Publication
                    </Link>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-border-subtle text-secondary-text hover:text-accent text-xs font-mono transition-colors"
                    >
                        <ExternalLink size={14} /> View Live Site
                    </Link>
                </div>
            </div>

            {/* Live Content Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.title}
                            className="p-6 bg-surface border border-border-subtle rounded-xl flex flex-col justify-between space-y-4 hover:border-accent/40 transition-colors"
                        >
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-secondary-text">{stat.title}</span>
                                    <div className="p-2 bg-accent/10 text-accent rounded-lg">
                                        <Icon size={18} />
                                    </div>
                                </div>
                                <div className="text-3xl font-extrabold text-primary-text">{stat.count}</div>
                                <p className="text-[11px] text-secondary-text font-mono">{stat.sub}</p>
                            </div>

                            <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-mono">
                                <Link href={stat.href} className="text-accent hover:underline flex items-center gap-1">
                                    Manage <ArrowUpRight size={13} />
                                </Link>
                                <Link
                                    href={stat.newHref}
                                    className="text-secondary-text hover:text-primary-text flex items-center gap-1"
                                >
                                    <Plus size={12} /> Add
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Media & Homepage Modules */}
            <div className="space-y-4">
                <h2 className="text-xs font-mono text-accent uppercase tracking-wider">
          // Homepage & Media Modules
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {quickManageModules.map((mod) => {
                        const Icon = mod.icon;
                        return (
                            <Link
                                key={mod.title}
                                href={mod.href}
                                className="p-5 bg-surface border border-border-subtle rounded-xl flex items-center justify-between gap-4 hover:border-accent/40 transition-colors group"
                            >
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="p-2.5 rounded-xl bg-background border border-border-subtle text-accent shrink-0">
                                        <Icon size={18} />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-sm font-bold text-primary-text group-hover:text-accent transition-colors truncate">
                                            {mod.title}
                                        </h3>
                                        <p className="text-xs font-mono text-secondary-text truncate">{mod.desc}</p>
                                    </div>
                                </div>

                                <span className="px-3 py-1.5 rounded-lg bg-background border border-border-subtle text-[11px] font-mono text-secondary-text group-hover:text-accent shrink-0">
                                    {mod.actionLabel} →
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Two-Column Recent Projects & Recent Feed Comments */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Projects Quick Edit */}
                <div className="p-6 bg-surface border border-border-subtle rounded-xl space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-mono text-accent uppercase tracking-wider">
              // Recent Projects
                        </h2>
                        <Link href="/projects" className="text-xs font-mono text-secondary-text hover:text-accent">
                            View All →
                        </Link>
                    </div>

                    {!projects || projects.length === 0 ? (
                        <p className="text-xs text-secondary-text py-4">No projects created yet.</p>
                    ) : (
                        <div className="divide-y divide-border-subtle">
                            {projects.slice(0, 5).map((proj) => (
                                <div key={proj.id} className="py-3 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-primary-text truncate">{proj.title}</p>
                                        <span className="text-[10px] font-mono text-secondary-text">
                                            {proj.published ? 'Published' : 'Draft'}
                                        </span>
                                    </div>
                                    <Link
                                        href={`/admin/projects/${proj.id}`}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-background border border-border-subtle text-[11px] font-mono text-secondary-text hover:text-accent shrink-0"
                                    >
                                        <Pencil size={11} /> Edit
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Visitor Comments Moderation */}
                <div className="p-6 bg-surface border border-border-subtle rounded-xl space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-mono text-accent uppercase tracking-wider flex items-center gap-1.5">
                            <MessageSquare size={13} /> Recent Feed Comments
                        </h2>
                        <Link href="/feed" className="text-xs font-mono text-secondary-text hover:text-accent">
                            Moderate on Feed →
                        </Link>
                    </div>

                    {!comments || comments.length === 0 ? (
                        <p className="text-xs text-secondary-text py-4">No visitor comments yet.</p>
                    ) : (
                        <div className="divide-y divide-border-subtle">
                            {comments.map((c) => (
                                <div key={c.id} className="py-3 space-y-1">
                                    <div className="flex items-center justify-between text-[11px] font-mono">
                                        <span className="font-bold text-primary-text">{c.author_name}</span>
                                        <span className="text-secondary-text">
                                            {new Date(c.created_at).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </span>
                                    </div>
                                    <p className="text-xs text-secondary-text line-clamp-2">{c.content}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function AdminDashboardPage() {
    return (
        <Suspense fallback={<AdminDashboardSkeleton />}>
            <AdminDashboardContent />
        </Suspense>
    );
}