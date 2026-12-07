import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/auth';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
    CertificationsManager,
    MediaLibraryImage,
} from '@/components/certifications/CertificationsManager';

function CertificationsSkeleton() {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
                <div
                    key={n}
                    className="bg-surface border border-border-subtle rounded-2xl overflow-hidden animate-pulse"
                >
                    <div className="aspect-[4/3] bg-background" />
                    <div className="p-5 space-y-2">
                        <div className="h-4 w-3/4 bg-background rounded" />
                        <div className="h-3 w-1/2 bg-background rounded" />
                    </div>
                </div>
            ))}
        </div>
    );
}

async function CertificationsContent() {
    await connection();

    const admin = await isAdminUser();
    const supabase = await createServerSupabaseClient();

    let query = supabase
        .from('certifications')
        .select('*')
        .order('created_at', { ascending: false });

    if (!admin) {
        query = query.eq('published', true);
    }

    const { data: certifications } = await query;

    let libraryImages: MediaLibraryImage[] = [];
    if (admin) {
        const [{ data: assets }, { data: activities }, { data: projects }] =
            await Promise.all([
                supabase
                    .from('media_assets')
                    .select('id, title, file_url')
                    .eq('file_type', 'image'),
                supabase.from('activities').select('id, title, summary, image_url'),
                supabase.from('projects').select('id, title, image_url, extra_image_url'),
            ]);

        const fromAssets: MediaLibraryImage[] = (assets || []).map((a) => ({
            id: `asset-${a.id}`,
            title: a.title,
            url: a.file_url,
            source: 'Media Library',
        }));

        const fromFeed: MediaLibraryImage[] = (activities || [])
            .filter((act) => Boolean(act.image_url))
            .map((act) => ({
                id: `feed-${act.id}`,
                title: act.title || act.summary?.slice(0, 35) || 'Feed Photo',
                url: act.image_url!,
                source: 'Feed',
            }));

        const fromProjects: MediaLibraryImage[] = (projects || []).flatMap((p) => {
            const imgs: MediaLibraryImage[] = [];
            if (p.image_url) {
                imgs.push({
                    id: `proj-1-${p.id}`,
                    title: `${p.title} (Thumb)`,
                    url: p.image_url,
                    source: 'Projects',
                });
            }
            if (p.extra_image_url) {
                imgs.push({
                    id: `proj-2-${p.id}`,
                    title: `${p.title} (Extra)`,
                    url: p.extra_image_url,
                    source: 'Projects',
                });
            }
            return imgs;
        });

        libraryImages = [...fromAssets, ...fromFeed, ...fromProjects];
    }

    return (
        <CertificationsManager
            isAdmin={admin}
            certifications={certifications || []}
            libraryImages={libraryImages}
        />
    );
}

export default function CertificationsPage() {
    return (
        <main className="py-12">
            <Container className="max-w-6xl space-y-10">
                <SectionHeading
                    eyebrow="CREDENTIALS"
                    title="Certifications & Awards"
                    subtitle="Verified academic achievements, research conference presentations, hackathon honors, and technical certifications."
                    className="mb-0"
                />

                <Suspense fallback={<CertificationsSkeleton />}>
                    <CertificationsContent />
                </Suspense>
            </Container>
        </main>
    );
}