import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/auth';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { PublicationsManager } from '@/components/publications/PublicationsManager';

function PublicationsSkeleton() {
    return (
        <div className="space-y-4 animate-pulse">
            {[1, 2].map((n) => (
                <div
                    key={n}
                    className="h-44 bg-surface border border-border-subtle rounded-2xl"
                />
            ))}
        </div>
    );
}

async function PublicationsContent({
    searchParams,
}: {
    searchParams: Promise<{ new?: string }>;
}) {
    await connection();

    const [admin, params] = await Promise.all([isAdminUser(), searchParams]);
    const supabase = await createServerSupabaseClient();

    let query = supabase
        .from('publications')
        .select('*')
        .order('year', { ascending: false })
        .order('created_at', { ascending: false });

    if (!admin) {
        query = query.eq('published', true);
    }

    const { data: publications } = await query;

    return (
        <PublicationsManager
            isAdmin={admin}
            publications={publications || []}
            autoOpenNew={params?.new === '1'}
        />
    );
}

export default function PublicationsPage({
    searchParams,
}: {
    searchParams: Promise<{ new?: string }>;
}) {
    return (
        <main className="py-12">
            <Container className="max-w-5xl space-y-10">
                <SectionHeading
                    eyebrow="RESEARCH OUTPUTS"
                    title="Publications & Manuscripts"
                    subtitle="Peer-reviewed journal articles, international conference proceedings, and ongoing research preprints."
                    className="mb-0"
                />

                <Suspense fallback={<PublicationsSkeleton />}>
                    <PublicationsContent searchParams={searchParams} />
                </Suspense>
            </Container>
        </main>
    );
}