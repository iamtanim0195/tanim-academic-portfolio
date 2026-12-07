'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { certificationSchema } from '@/lib/validations';
import { isAdminUser } from '@/lib/auth';

async function verifyAdmin() {
    const authorized = await isAdminUser();
    if (!authorized) {
        throw new Error('Unauthorized: Admin access required.');
    }
    return await createServerSupabaseClient();
}

export async function createCertificationAction(formData: FormData) {
    const supabase = await verifyAdmin();

    const raw = {
        title: formData.get('title'),
        imageUrl: formData.get('imageUrl'),
        issuer: formData.get('issuer') || '',
        issuedDate: formData.get('issuedDate') || '',
        credentialUrl: formData.get('credentialUrl') || '',
        published: formData.get('published') === 'on',
    };

    const parsed = certificationSchema.safeParse(raw);
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message || 'Invalid certification data' };
    }

    const { error } = await supabase.from('certifications').insert({
        title: parsed.data.title.trim(),
        image_url: parsed.data.imageUrl.trim(),
        issuer: parsed.data.issuer.trim() || null,
        issued_date: parsed.data.issuedDate.trim() || null,
        credential_url: parsed.data.credentialUrl || null,
        published: parsed.data.published,
    });

    if (error) return { error: error.message };

    revalidatePath('/certifications');
    revalidatePath('/admin/media');
    return { success: true };
}

export async function updateCertificationAction(id: string, formData: FormData) {
    const supabase = await verifyAdmin();

    const raw = {
        title: formData.get('title'),
        imageUrl: formData.get('imageUrl'),
        issuer: formData.get('issuer') || '',
        issuedDate: formData.get('issuedDate') || '',
        credentialUrl: formData.get('credentialUrl') || '',
        published: formData.get('published') === 'on',
    };

    const parsed = certificationSchema.safeParse(raw);
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message || 'Invalid certification data' };
    }

    const { error } = await supabase
        .from('certifications')
        .update({
            title: parsed.data.title.trim(),
            image_url: parsed.data.imageUrl.trim(),
            issuer: parsed.data.issuer.trim() || null,
            issued_date: parsed.data.issuedDate.trim() || null,
            credential_url: parsed.data.credentialUrl || null,
            published: parsed.data.published,
        })
        .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/certifications');
    revalidatePath('/admin/media');
    return { success: true };
}

export async function deleteCertificationAction(id: string) {
    const supabase = await verifyAdmin();
    const { error } = await supabase.from('certifications').delete().eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/certifications');
    revalidatePath('/admin/media');
    return { success: true };
}