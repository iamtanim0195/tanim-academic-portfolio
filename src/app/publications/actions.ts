'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { publicationSchema } from '@/lib/validations';
import { isAdminUser } from '@/lib/auth';

async function verifyAdmin() {
    const authorized = await isAdminUser();
    if (!authorized) {
        throw new Error('Unauthorized: Admin authentication required.');
    }
    return await createServerSupabaseClient();
}

function toAuthorsArray(input: unknown): string[] {
    if (Array.isArray(input)) {
        return input.map((a) => String(a).trim()).filter(Boolean);
    }
    return String(input || '')
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
}

export async function createPublicationAction(formData: FormData) {
    const supabase = await verifyAdmin();

    const raw = {
        title: formData.get('title'),
        authors: formData.get('authors'),
        venue: formData.get('venue'),
        year: formData.get('year') || 2026,
        publicationType: formData.get('publicationType') || 'journal',
        abstract: formData.get('abstract') || '',
        doiUrl: formData.get('doiUrl') || '',
        pdfUrl: formData.get('pdfUrl') || '',
        codeUrl: formData.get('codeUrl') || '',
        published: formData.get('published') === 'on',
    };

    const parsed = publicationSchema.safeParse(raw);
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message || 'Invalid publication data' };
    }

    const authorsArray = toAuthorsArray(parsed.data.authors);

    const { error } = await supabase.from('publications').insert({
        title: parsed.data.title.trim(),
        authors: authorsArray,
        venue: parsed.data.venue.trim(),
        year: parsed.data.year,
        publication_type: parsed.data.publicationType,
        abstract: parsed.data.abstract.trim() || null,
        doi_url: parsed.data.doiUrl || null,
        pdf_url: parsed.data.pdfUrl || null,
        code_url: parsed.data.codeUrl || null,
        published: parsed.data.published,
    });

    if (error) return { error: error.message };

    revalidatePath('/publications');
    revalidatePath('/admin');
    return { success: true };
}

export async function updatePublicationAction(id: string, formData: FormData) {
    const supabase = await verifyAdmin();

    const raw = {
        title: formData.get('title'),
        authors: formData.get('authors'),
        venue: formData.get('venue'),
        year: formData.get('year') || 2026,
        publicationType: formData.get('publicationType') || 'journal',
        abstract: formData.get('abstract') || '',
        doiUrl: formData.get('doiUrl') || '',
        pdfUrl: formData.get('pdfUrl') || '',
        codeUrl: formData.get('codeUrl') || '',
        published: formData.get('published') === 'on',
    };

    const parsed = publicationSchema.safeParse(raw);
    if (!parsed.success) {
        return { error: parsed.error.issues[0]?.message || 'Invalid publication data' };
    }

    const authorsArray = toAuthorsArray(parsed.data.authors);

    const { error } = await supabase
        .from('publications')
        .update({
            title: parsed.data.title.trim(),
            authors: authorsArray,
            venue: parsed.data.venue.trim(),
            year: parsed.data.year,
            publication_type: parsed.data.publicationType,
            abstract: parsed.data.abstract.trim() || null,
            doi_url: parsed.data.doiUrl || null,
            pdf_url: parsed.data.pdfUrl || null,
            code_url: parsed.data.codeUrl || null,
            published: parsed.data.published,
        })
        .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/publications');
    revalidatePath('/admin');
    return { success: true };
}

export async function deletePublicationAction(id: string) {
    const supabase = await verifyAdmin();
    const { error } = await supabase.from('publications').delete().eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/publications');
    revalidatePath('/admin');
    return { success: true };
}