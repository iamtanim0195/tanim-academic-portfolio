import React from 'react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/auth';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
    CertificationsManager,
    MediaLibraryImage,
} from '@/components/certifications/CertificationsManager';

export default async function CertificationsPage() {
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

    // Gather existing images across Media Library, Feed, and Projects for the admin picker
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
        <main className="py-12">
            <Container className="max-w-6xl space-y-10">
                <SectionHeading
                    eyebrow="CREDENTIALS"
                    title="Certifications & Awards"
                    subtitle="Verified academic achievements, research conference presentations, hackathon honors, and technical certifications."
                    className="mb-0"
                />

                <CertificationsManager
                    isAdmin={admin}
                    certifications={certifications || []}
                    libraryImages={libraryImages}
                />
            </Container>
        </main>
    );
}