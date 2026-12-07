import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        const { error } = await supabase
            .from('site_sections')
            .select('id', { count: 'exact', head: true });

        if (error) {
            return new NextResponse('DB_ERR', { status: 500 });
        }

        return new NextResponse('OK', {
            status: 200,
            headers: { 'Content-Type': 'text/plain' },
        });
    } catch {
        return new NextResponse('ERR', { status: 500 });
    }
}