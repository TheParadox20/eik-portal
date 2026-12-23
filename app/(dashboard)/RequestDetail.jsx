'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { useState } from 'react'
import { load } from '@/app/lib/storage'
import useUser from '@/app/lib/hooks/useUser'
import Pay from '@/app/ui/Pay'
import { SIGNUP_FEE } from '@/app/lib/instructions'

const stages = { payment: 'Payment confirmation', profile: 'Membership review', final: 'Registrar approval', council: 'Council approval' }
const decisions = { approve: 'Approved', return: 'Returned for correction', reject: 'Rejected' }
const date = value => new Date(value).toLocaleString('en-KE', {dateStyle: 'medium', timeStyle: 'short'})
const money = value => 'KES ' + Number(value).toLocaleString('en-KE')
const manualMethods = {
    bank: { title: 'Paid by bank', label: 'Payment reference number', field: 'bank_reference', maxLength: 64, via: 'by bank' },
    mpesa: { title: 'Enter M-Pesa code manually', label: 'M-Pesa transaction code', field: 'manual_mpesa_code', maxLength: 10, via: 'by M-Pesa' },
}
// The API reads manual payment times as East Africa Time.
const nairobiNow = () => new Date().toLocaleString('sv-SE', {timeZone: 'Africa/Nairobi'}).slice(0, 16).replace(' ', 'T')
const button = 'rounded-md px-4 py-2 text-sm font-semibold disabled:opacity-50'
const panel = 'rounded-lg border border-slate-200 bg-white p-5 space-y-4'

export async function api(path, method = 'GET', body) {
    const response = await fetch(process.env.NEXT_PUBLIC_API_URL + path, {
        method,
        headers: {
            Authorization: 'Bearer ' + load('token'),
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        body: body && JSON.stringify(body),
    })
    if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        throw new Error(result.message || result.error || 'Request failed. Please try again.')
    }
    return /application\/pdf|text\/csv/.test(response.headers.get('content-type')) ? response.blob() : response.json()
}

function Fields({values}) {
    return <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {Object.entries(values || {}).filter(([key,value]) =>
            !['id','user_id','created_at','updated_at'].includes(key) && value != null && value !== ''
        ).map(([key,value]) => <div key={key} className="break-words">
            <dt className="text-slate-500 capitalize">{key.replaceAll('_',' ')}</dt>
            <dd>{key === 'practicing' ? (value ? 'Yes' : 'No') : String(value)}</dd>
        </div>)}
    </dl>
}

function Profile({profile}) {
    return <section className={panel}>
        <h2 className="text-lg font-semibold">Membership profile</h2>
        <Fields values={{...profile.member,...profile.details}} />
        {['education','professions'].map(key => profile[key].length > 0 && <div key={key} className="space-y-3">
            <h3 className="font-semibold capitalize">{key}</h3>
            {profile[key].map(row => <Fields values={row} key={row.id} />)}
        </div>)}
        <h3 className="font-semibold">Documents</h3>
        {!profile.files.length && <p>No documents attached.</p>}
        {profile.files.map(file => <a key={file.id} href={file.url} target="_blank" rel="noopener noreferrer"
            className="block text-secondary underline break-all">{file.title} · {file.name}</a>)}
    </section>
}

export default function RequestDetail({id, close, personal = false}) {
    const path = '/approval-requests/' + id
    const {data, error, mutate} = useSWR(path, key => api(key), { revalidateOnFocus: false })
    const [reason,setReason] = useState('')
    const [replacePayment,setReplacePayment] = useState(false)
    const [payment,setPayment] = useState(null)
    const [reference,setReference] = useState('')
    const [paidAt,setPaidAt] = useState('')
    const [busy,setBusy] = useState(false)
    const [failure,setFailure] = useState('')
    const {user, mutate: refreshUser} = useUser()
    if (error) return <p role="alert">{failure || error.message}</p>
    if (!data) return <p>Loading request…</p>
    const {application, financial, profile, can_review, can_resubmit, evidence_version, council} = data
    const owner = user.id === application.user_id
    const paymentStage = application.stage === 'payment'
    const manual = manualMethods[payment]
    const canApprove = !paymentStage || financial?.amount_due === 0 || (financial?.amount_due > 0 && (manual ? reference.trim() && paidAt : payment))
    const {revision} = application

    async function submit(decision) {
        if (busy) return
        setBusy(true)
        setFailure('')
        try {
            if (can_resubmit) await api(path,'PATCH',{revision, replace_payment: replacePayment})
            else await api(path + '/decisions','POST',{
                decision, revision, evidence_version, reason: reason.trim(),
                ...(decision === 'approve' && (manual ? {[manual.field]: reference.trim(), paid_at: paidAt} : {payment_id: payment})),
            })
            await refreshUser()
            close(can_resubmit ? 'Request resubmitted.' :
                decision === 'approve' && paymentStage && manual ? 'Payment approved. The receipt will be emailed to the member.' : 'Decision recorded.')
        } catch (err) {
            setFailure(err.message)
            setPayment(current => manualMethods[current] ? current : null)
            await mutate()
        } finally {
            setBusy(false)
        }
    }

    async function receipt(row) {
        try {
            const blob = await api(path + '/receipts/' + row.id)
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'EIK-receipt-' + row.MpesaReceiptNumber + '.pdf'
            link.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
        } catch (err) {
            setFailure(err.message)
        }
    }

    return <div className="space-y-5">
        <header>
            <h1 className="text-2xl font-semibold">EPIK membership request #{id} {application.certificate?.year}</h1>
            <p className="mt-2">{application.member.name} · {application.member.number}</p>
            <p className="text-secondary font-semibold">{stages[application.stage]} · {application.status}</p>
            {council && <p className="text-sm text-slate-600">{council.approved} of {council.required} council approvals received</p>}
        </header>
        {application.decisions.length > 0 && <section className={panel}>
            <h2 className="font-semibold">Review history</h2>
            {application.decisions.map(row => <div key={row.id}>
                <p>{stages[row.stage]} · {decisions[row.decision]}</p>
                <p className="text-sm text-slate-500">{row.reviewer_name} · {date(row.created_at)}</p>
                {row.reason && <p className="mt-2 whitespace-pre-wrap break-words">{row.reason}</p>}
            </div>)}
        </section>}
        {financial && <section className={panel}>
            <h2 className="text-lg font-semibold">Payment details</h2>
            {financial.amount_due == null && <p>A valid membership category is required to confirm the fee.</p>}
            {financial.amount_due != null && <p>Amount due · {money(financial.amount_due)} {financial.invoice}{financial.includes_annual && ' (registration and annual fee)'}</p>}
            {financial.amount_due === 0 ? <p>This category has no fee.</p> :
                !financial.payments.length && <p>No confirmed payment found for this request.</p>}
            {financial.payments.map(row => <div key={row.id} className="border-t pt-3 space-y-2">
                <label className="flex items-center gap-3">
                    {paymentStage && can_review && <input type="radio" name="payment" checked={payment === row.id}
                        onChange={() => setPayment(row.id)} />}
                    <strong>{money(row.amount)} · {row.bank_reference && 'Bank '}{row.MpesaReceiptNumber}</strong>
                    {application.payment_id === row.id && <span>Confirmed</span>}
                </label>
                <p className="text-sm">{row.AccountReference} · {row.paid_at ? date(row.paid_at) : 'Recorded ' + date(row.created_at)}</p>
                {row.receipt_sent_at ? <button className="text-secondary underline" onClick={() => receipt(row)}>Download receipt</button> : <p>{row.paid_at ? 'Receipt pending' : 'Historical payment · No issued PDF on file'}</p>}
            </div>)}
            {paymentStage && can_review && financial.amount_due > 0 && Object.entries(manualMethods).map(([method, option]) => <div key={method} className="border-t pt-3 space-y-3">
                <label className="flex items-center gap-3">
                    <input type="radio" name="payment" checked={payment === method}
                        onChange={() => { setPayment(method); setReference('') }} />
                    <strong>{option.title}</strong>
                </label>
                {payment === method && <div className="space-y-3 text-sm">
                    <label className="block font-semibold">{option.label}
                        <input type="text" maxLength={option.maxLength} autoComplete="off" value={reference}
                            onChange={event => setReference(event.target.value)}
                            className="mt-1 block w-full max-w-sm rounded border border-slate-300 px-3 py-2 font-normal" />
                    </label>
                    <label className="block font-semibold">Payment date and time (EAT)
                        <input type="datetime-local" max={nairobiNow()} value={paidAt}
                            onChange={event => setPaidAt(event.target.value)}
                            className="mt-1 block w-full max-w-sm rounded border border-slate-300 px-3 py-2 font-normal" />
                    </label>
                    <p className="text-slate-600">
                        Approving confirms that EIK received {money(financial.amount_due)} {option.via} and emails the member a receipt.</p>
                </div>}
            </div>)}
            {owner && paymentStage && ['returned','pending'].includes(application.status) && financial.amount_due > 0 &&
                !financial.payments.some(row => Number(row.amount) === financial.amount_due) &&
                <details><summary className="cursor-pointer text-secondary">Make payment</summary>
                    <Pay includesRegistration={financial.includes_registration} category={profile.details?.category} title={application.kind !== 'membership' ? 'Annual Fees' : financial.includes_annual ? SIGNUP_FEE : 'Registration fee'}
                        email={application.billing_email} phone={profile.details?.phone} amount={financial.amount_due}
                        renewalYear={financial.has_renewal ? application.certificate?.year : undefined} />
                </details>}
        </section>}
        {!personal && owner && profile && !profile.details && <Link className="text-secondary underline" href="/profile">Complete your membership profile to see the fee</Link>}
        {!personal && profile && <Profile profile={profile} />}
        {can_resubmit && <section className={panel}>
            {personal ? <p>Update your profile and documents below, then resubmit your request.</p> :
                <Link className="text-secondary underline block" href="/profile">Update profile and documents</Link>}
            {!paymentStage && <label className="block text-sm">
                <input type="checkbox" checked={replacePayment} onChange={event=>setReplacePayment(event.target.checked)} /> Request a new payment review
            </label>}
            <button disabled={busy} className={button+' bg-secondary text-white'} onClick={() => submit()}>Resubmit request</button>
        </section>}
        {!personal && can_review && <section className={panel}>
            <label className="block font-semibold" htmlFor="reason">Reason for correction or rejection</label>
            <textarea id="reason" rows={3} maxLength={3000} value={reason} onChange={e=>setReason(e.target.value)}
                className="w-full border rounded p-3" placeholder="Explain what the applicant needs to know." />
            <div className="flex flex-wrap gap-2">
                <button className={button+' bg-secondary text-white'} disabled={busy || !canApprove} onClick={()=>submit('approve')}>Approve</button>
                <button className={button+' border border-secondary text-secondary'} disabled={busy || !reason.trim()} onClick={()=>submit('return')}>Return for correction</button>
                <button className={button+' border border-warning text-warning'} disabled={busy || !reason.trim()} onClick={()=>submit('reject')}>Reject</button>
            </div>
        </section>}
        {!owner && !can_review && <p>Read-only access to this request.</p>}
        {failure && <p className="text-warning" role="alert">{failure}</p>}
    </div>
}
