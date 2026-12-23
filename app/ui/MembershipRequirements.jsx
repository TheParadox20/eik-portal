import { membership } from '@/app/lib/instructions';

export function appendDocuments(form, category, files, qualification) {
    if (membership(category) === membership('Lead')) {
        form.append('qualifying_degree', qualification.degree);
        form.append('relevant_experience_years', qualification.years);
    }
    const kinds = Object.keys(membership(category).documents);
    form.append('file_count', String(kinds.reduce((count, kind) => count + (files[kind]?.length ?? 0), 0)));
    for (const kind of kinds) {
        for (const file of files[kind] ?? []) form.append(`documents[${kind}][]`, file);
    }
}

export function hasDocuments(category, files, qualification) {
    const terms = membership(category);
    if (terms === membership('Lead')) {
        const minimum = {bachelor: 8, master: 3, doctorate: 2}[qualification.degree];
        if (!minimum || !Number.isInteger(Number(qualification.years)) || Number(qualification.years) < minimum) return false;
    }
    return terms && Object.keys(terms.documents).every(kind =>
        kind === 'professional' || files[kind]?.length);
}

export default function MembershipRequirements({category, files, setFiles, consent, setConsent, qualification, setQualification}) {
    const terms = membership(category);
    if (!terms) return <p>Please contact membership services to update your membership category.</p>;
    return <fieldset className="space-y-4">
        <legend className="font-semibold">{category} membership requirements</legend>
        <ul className="list-disc pl-5">{terms.qualifications.map(line => <li key={line}>{line}</li>)}</ul>
        {terms === membership('Lead') && <div className="grid gap-3 md:grid-cols-2">
            <label>Qualifying degree
                <select className="block border p-2" value={qualification.degree ?? ''} onChange={e => setQualification({...qualification, degree: e.target.value})}>
                    <option value="">Select degree</option><option value="bachelor">Bachelor’s</option>
                    <option value="master">Master’s</option><option value="doctorate">Doctorate</option>
                </select>
            </label>
            <label>Completed years of relevant experience
                <input className="block border p-2" type="number" min="0" value={qualification.years ?? ''} onChange={e => setQualification({...qualification, years: e.target.value})}/>
            </label>
        </div>}
        {Object.entries(terms.documents).map(([kind, label]) => <div key={kind}>
            <label className="block">
                <span>{label}</span>
                <span className="relative mt-1 block rounded-md border-2 border-dashed border-blue-300 p-5 text-center hover:bg-blue-50 focus-within:ring-2 focus-within:ring-blue-600">
                    <span className="font-semibold text-blue-700 underline">Choose files</span> or drag and drop here
                    <input type="file" multiple className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        onChange={event => {
                            const added = Array.from(event.target.files);
                            setFiles(previous => ({...previous, [kind]: [...(previous[kind] ?? []), ...added]}));
                            event.target.value = '';
                        }}/>
                </span>
            </label>
            {files[kind]?.map((file, i) => <div key={i} className="mt-1 flex items-center gap-3 text-sm">
                <span className="break-all">{file.name}</span>
                <button type="button" className="text-blue-700 underline" aria-label={`Remove ${file.name}`}
                    onClick={() => setFiles(previous => ({...previous, [kind]: previous[kind].filter((_, index) => index !== i)}))}>
                    Remove
                </button>
            </div>)}
        </div>)}
        <div className="flex items-baseline gap-2">
            <input id="membership-consent" type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/>
            <span><label htmlFor="membership-consent">I agree to the membership terms and conditions.</label>{' '}
                <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">Read terms</a>
            </span>
        </div>
    </fieldset>;
}
