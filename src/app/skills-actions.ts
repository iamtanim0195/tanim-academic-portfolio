'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { skillSchema } from '@/lib/validations';
import { isAdminUser } from '@/lib/auth';

async function verifyAdmin() {
    const authorized = await isAdminUser();
    if (!authorized) {
        throw new Error('Unauthorized: Admin authentication required.');
    }
    return await createServerSupabaseClient();
}

export async function addSkillAction(formData: FormData) {
    const supabase = await verifyAdmin();

    const raw = {
        name: formData.get('name'),
        category: formData.get('category'),
        proficiency: formData.get('proficiency') || 85,
        orderIndex: formData.get('orderIndex') || 0,
    };

    const parsed = skillSchema.safeParse(raw);
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message || 'Invalid skill data' };
    }

    const { error } = await supabase.from('skills').insert({
        name: parsed.data.name.trim(),
        category: parsed.data.category.trim(),
        proficiency: parsed.data.proficiency,
        order_index: parsed.data.orderIndex,
    });

    if (error) return { error: error.message };

    revalidatePath('/');
    return { success: true };
}

export async function updateSkillAction(id: string, formData: FormData) {
    const supabase = await verifyAdmin();

    const raw = {
        name: formData.get('name'),
        category: formData.get('category'),
        proficiency: formData.get('proficiency') || 85,
        orderIndex: formData.get('orderIndex') || 0,
    };

    const parsed = skillSchema.safeParse(raw);
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message || 'Invalid skill data' };
    }

    const { error } = await supabase
        .from('skills')
        .update({
            name: parsed.data.name.trim(),
            category: parsed.data.category.trim(),
            proficiency: parsed.data.proficiency,
            order_index: parsed.data.orderIndex,
        })
        .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/');
    return { success: true };
}

export async function deleteSkillAction(id: string) {
    const supabase = await verifyAdmin();
    const { error } = await supabase.from('skills').delete().eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/');
    return { success: true };
}