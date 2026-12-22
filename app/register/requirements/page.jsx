'use client'

import { useContext } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SignupContext } from '@/app/lib/SignupProvider';
import MembershipRequirements, {hasDocuments} from '@/app/ui/MembershipRequirements';

export default function RequirementsPage() {
    const {Category: [category], Requirements: [files, setFiles], Consent: [consent, setConsent], Qualification: [qualification, setQualification]} = useContext(SignupContext);
    const router = useRouter();
    return <section className="space-y-6 p-8">
        <MembershipRequirements {...{category, files, setFiles, consent, setConsent, qualification, setQualification}}/>
        <div className="flex justify-between">
            <Link href={category === 'Firm' ? '/register/bio' : category === 'Lead' ? '/register/experience' : '/register/education'}>Previous</Link>
            <button disabled={!consent || !hasDocuments(category, files, qualification)} onClick={() => router.push('/register/payment')}
                className="rounded-md bg-primary text-white px-6 py-2 disabled:opacity-50">Payment</button>
        </div>
    </section>;
}
