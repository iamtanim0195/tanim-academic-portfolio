import { redirect } from 'next/navigation';

export default function NewPublicationRedirectPage() {
    redirect('/publications?new=1');
}