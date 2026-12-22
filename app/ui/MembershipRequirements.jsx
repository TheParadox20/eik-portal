import { membership } from '@/app/lib/instructions';

export function appendDocuments(form, category, files, qualification, selected = {}) {
    if (membership(category) === membership('Lead')) {
        form.append('qualifying_degree', qualification.degree);
        form.append('relevant_experience_years', qualification.years);
    }
    const kinds = Object.keys(membership(category).documents);
    form.append('file_count', String(kinds.reduce((count, kind) => count + (files[kind]?.length ?? 0), 0)));
    for (const [id, kind] of Object.entries(selected)) {
        if (kind) form.append(`existing_documents[${kind}][]`, id);
    }
    for (const kind of kinds) {
        for (const file of files[kind] ?? []) form.append(`documents[${kind}][]`, file);
    }
}

export function hasDocuments(category, files, qualification, existing = [], selected = {}) {
    const terms = membership(category);
    if (terms === membership('Lead')) {
        const minimum = {bachelor: 8, master: 3, doctorate: 2}[qualification.degree];
        if (!minimum || !Number.isInteger(Number(qualification.years)) || Number(qualification.years) < minimum) return false;
    }
    return terms && Object.keys(terms.documents).every(kind =>
        kind === 'professional' || files[kind]?.length || Object.values(selected).includes(kind) || existing.some(doc => doc.title === kind));
}

export default function MembershipRequirements({category, files, setFiles, consent, setConsent, qualification, setQualification, existing = []}) {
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
        {Object.entries(terms.documents).map(([kind, label]) => <label key={kind} className="block">
            <span>{label}{existing.some(doc => doc.title === kind) ? ' (on file)' : ''}</span>
            <input type="file" multiple className="block" onChange={e => setFiles({...files, [kind]: Array.from(e.target.files)})}/>
            {files[kind]?.map((file, i) => <small className="block" key={i}>{file.name}</small>)}
        </label>)}
        <label className="block"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/> I/We authorize the Environmental Professionals Institute of Kenya (EPIK) Council to verify our suitability, credentials, qualifications and information for registration under the Environmental Professionals Institute of Kenya Act, 2026. I/We undertake to provide additional information or documentation the Council requires and confirm the application is true, accurate and complete to the best of my/our knowledge.</label>
    </fieldset>;
}
