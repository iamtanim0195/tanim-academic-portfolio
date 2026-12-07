'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { aboutSchema } from '@/lib/validations';
import { isAdminUser } from '@/lib/auth';

export async function updateAboutAction(formData: FormData) {
    const authorized = await isAdminUser();
    if (!authorized) {
        return { error: 'Unauthorized: Admin authentication required.' };
    }

    const raw = {
        subtitle: formData.get('subtitle'),
        bioParagraphs: formData.get('bioParagraphs'),
        researchObjective: formData.get('researchObjective'),
        degreeProgram: formData.get('degreeProgram'),
        focusArea: formData.get('focusArea'),
        targetGoal: formData.get('targetGoal'),
        milestones: formData.get('milestones') || '',
    };

    const parsed = aboutSchema.safeParse(raw);
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message || 'Invalid About data' };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from('about_content').upsert({
        id: 'main',
        subtitle: parsed.data.subtitle.trim(),
        bio_paragraphs: parsed.data.bioParagraphs.trim(),
        research_objective: parsed.data.researchObjective.trim(),
        degree_program: parsed.data.degreeProgram.trim(),
        focus_area: parsed.data.focusArea.trim(),
        target_goal: parsed.data.targetGoal.trim(),
        milestones: parsed.data.milestones,
        updated_at: new Date().toISOString(),
    });

    if (error) return { error: error.message };

    revalidatePath('/about');
    return { success: true };
}