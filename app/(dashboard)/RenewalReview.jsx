'use client'

import { useRef, useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { fetcher } from '@/app/lib/data';
import { load } from '@/app/lib/storage';
import * as instructions from '@/app/lib/instructions';
import File from '@/app/ui/File';
import Overlay from '@/app/ui/overlay';

export default function RenewalReview({year, onClose, onContinue}) {
    const profile = useSWR(['/profile', {}], key => fetcher(key, {throwOnError: true}));
    const documents = useSWR(['/files/requirements', {}], key => fetcher(key, {throwOnError: true}));
    const { mutate } = useSWRConfig();
    const [files, setFiles] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const submitting = useRef(false);
    const category = profile.data?.profile?.category;
    const requirements = instructions[category === 'Firm' ? 'Firms' : category];
    const loading = profile.isLoading || documents.isLoading;
    const loadFailed = profile.error || documents.error || !category || !Array.isArray(documents.data);

    function close() {
        if (!submitting.current) onClose();
    }

    async function save() {
        if (submitting.current) return;
        submitting.current = true;
        setSaving(true);
        setError('');
        try {
            const form = new FormData();
            form.append('file_count', String(files.length));
            files.forEach(file => form.append('documents[]', file));
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/membership/renewal/review`, {
                method: 'POST',
                headers: {Authorization: `Bearer ${load('token')}`, Accept: 'application/json'},
                body: form,
            });
            if (!response.ok) {
                const details = await response.json().catch(() => ({}));
                const message = Object.values(details.errors ?? {}).flat()[0];
                throw new Error(message || (response.status === 422 && details.message) || 'Your review could not be saved. Please try again.');
            }
            const result = await response.json();
            await mutate(key => Array.isArray(key) && key[0] === '/files/requirements' && !key[1]?.id,
                result.documents, {revalidate: false});
            onContinue({year: result.year, amount: result.amount});
        } catch (err) {
            setError(err.message);
        } finally {
            submitting.current = false;
            setSaving(false);
        }
    }

    return (
        <Overlay id="membership-renewal" control={close} className="flex items-center justify-center p-4">
            <section role="dialog" aria-modal="true" aria-labelledby="renewal-title"
                className="w-[min(90vw,40rem)] max-h-[88vh] overflow-y-auto rounded-lg bg-white p-5 md:p-8">
                <h2 id="renewal-title" className="text-xl text-primary font-semibold">Renew membership for {year}</h2>
                {loading ? <p className="my-5" role="status">Loading your documents…</p> : loadFailed ? (
                    <div role="alert" className="my-5">
                        Unable to load your membership details.{' '}
                        <button className="underline" onClick={() => {profile.mutate(); documents.mutate();}}>Retry</button>
                    </div>
                ) : (
                    <>
                        <h3 className="mt-5 font-semibold">{category} membership requirements</h3>
                        {requirements ? (
                            <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">
                                {requirements.map(item => <li key={item}>{item}</li>)}
                            </ul>
                        ) : <p className="mt-2">No requirements are listed for this category.</p>}
                        <h3 className="mt-5 font-semibold">Documents on file</h3>
                        {documents.data.length ? (
                            <ul className="mt-2 space-y-1">
                                {documents.data.map((doc, index) => (
                                    <li key={doc.id ?? index}><a className="text-secondary underline break-all" href={doc.url}
                                        target="_blank" rel="noopener noreferrer" download={doc.name}>{doc.name}</a></li>
                                ))}
                            </ul>
                        ) : <p className="mt-1 text-sm">You have no documents on file.</p>}
                        <fieldset disabled={saving} className={`mt-5 ${saving ? 'pointer-events-none' : ''}`}>
                            <legend className="font-semibold mb-2">Add supporting documents</legend>
                            <File files={files} setFiles={setFiles} type="all" />
                        </fieldset>
                    </>
                )}
                {error && <p role="alert" className="mt-3 text-warning">{error}</p>}
                <div className="mt-6 flex justify-end gap-4">
                    <button disabled={saving} onClick={close}>Cancel</button>
                    <button disabled={loading || Boolean(loadFailed) || saving} onClick={save}
                        className="rounded-md bg-primary text-white font-semibold px-4 py-2 disabled:opacity-50">
                        {saving ? 'Saving…' : 'Continue to payment'}
                    </button>
                </div>
            </section>
        </Overlay>
    );
}
