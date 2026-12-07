import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/auth';
import { Container } from '@/components/ui/Container';
import { AboutView, AboutData } from '@/components/about/AboutView';

const DEFAULT_ABOUT: AboutData = {
    subtitle:
        'Computer Science & Engineering student aiming for advanced research in autonomous intelligent systems.',
    bio_paragraphs:
        "I am an undergraduate Computer Science and Engineering student with a core academic focus on Robotics, Deep Reinforcement Learning, and Computer Vision. My work centers on creating adaptive control algorithms and perception systems capable of operating under unmapped, dynamic environments.\n\nCurrently preparing applications for fully funded Master's degree research programs, including prestigious international opportunities such as Erasmus Mundus Joint Master Degrees. I aspire to bridge the gap between theoretical machine learning models and real-time physical robotic deployment.",
    research_objective:
        'Developing robust sample-efficient reinforcement learning frameworks combined with spatial vision perception for multi-agent autonomous robotic navigation.',
    degree_program: 'B.Sc. in Computer Science & Eng.',
    focus_area: 'Robotics & Artificial Intelligence',
    target_goal: 'Erasmus Mundus & MS Scholarships',
    milestones: [
        'Robotics Lab Research Assistant',
        'Published Conference Co-Author',
        'National Robotics Contest Finalist',
    ],
};

function AboutSkeleton() {
    return (
        <div className="space-y-8 animate-pulse">
            <div className="space-y-3">
                <div className="h-3 w-24 bg-surface rounded" />
                <div className="h-9 w-48 bg-surface rounded" />
                <div className="h-4 w-2/3 bg-surface rounded" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 h-72 bg-surface rounded-xl" />
                <div className="lg:col-span-4 h-72 bg-surface rounded-xl" />
            </div>
        </div>
    );
}

async function AboutContent() {
    await connection();

    const admin = await isAdminUser();
    const supabase = await createServerSupabaseClient();

    const [{ data: aboutRow }, { data: activeCv }] = await Promise.all([
        supabase.from('about_content').select('*').eq('id', 'main').maybeSingle(),
        supabase
            .from('cv_links')
            .select('url')
            .eq('is_active', true)
            .maybeSingle(),
    ]);

    const aboutData: AboutData = aboutRow
        ? {
            subtitle: aboutRow.subtitle,
            bio_paragraphs: aboutRow.bio_paragraphs,
            research_objective: aboutRow.research_objective,
            degree_program: aboutRow.degree_program,
            focus_area: aboutRow.focus_area,
            target_goal: aboutRow.target_goal,
            milestones: aboutRow.milestones || [],
        }
        : DEFAULT_ABOUT;

    return (
        <AboutView
            isAdmin={admin}
            data={aboutData}
            activeCvUrl={activeCv?.url || null}
        />
    );
}

export default function AboutPage() {
    return (
        <main className="py-12">
            <Container className="space-y-12">
                <Suspense fallback={<AboutSkeleton />}>
                    <AboutContent />
                </Suspense>
            </Container>
        </main>
    );
}