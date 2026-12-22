'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { useState } from 'react'
import { load } from '@/app/lib/storage'
import useUser from '@/app/lib/hooks/useUser'
import Pay from '@/app/ui/Pay'

const stages = { payment: 'Payment confirmation', profile: 'Membership review', final: 'Registrar approval' }
const decisions = { approve: 'Approved', return: 'Returned for correction', reject: 'Rejected' }
const date = value => new Date(value).toLocaleString('en-KE', {dateStyle: 'medium', timeStyle: 'short'})
const money = value => 'KES ' + Number(value).toLocaleString('en-KE')
const button = 'rounded-md px-4 py-2 text-sm font-semibold disabled:opacity-50'
const panel = 'rounded-lg border border-slate-200 bg-white p-5 space-y-4'

async function api(path, method = 'GET', body) {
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
    return response.headers.get('content-type')?.includes('application/pdf') ? response.blob() : response.json()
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

function RequestDetail({id, close}) {
    const path = '/approval-requests/' + id
    const {data, error, mutate} = useSWR(path, key => api(key), { revalidateOnFocus: false })
    const [reason,setReason] = useState('')
    const [replacePayment,setReplacePayment] = useState(false)
    const [payment,setPayment] = useState(null)
    const [busy,setBusy] = useState(false)
    const [failure,setFailure] = useState('')
    const {user, mutate: refreshUser} = useUser()
    if (error) return <p role="alert">{failure || error.message}</p>
    if (!data) return <p>Loading request…</p>
    const {application, financial, profile, can_review, can_resubmit, evidence_version} = data
    const owner = user.id === application.user_id
    const paymentStage = application.stage === 'payment'
    const canApprove = !paymentStage || financial?.amount_due === 0 || (financial?.amount_due > 0 && payment)
    const {revision} = application

    async function submit(decision) {
        if (busy) return
        setBusy(true)
        setFailure('')
        try {
            if (can_resubmit) await api(path,'PATCH',{revision, replace_payment: replacePayment})
            else await api(path + '/decisions','POST',{
                decision, revision, evidence_version, reason: reason.trim(), payment_id: payment,
            })
            await refreshUser()
            close(can_resubmit ? 'Request resubmitted.' : 'Decision recorded.')
        } catch (err) {
            setFailure(err.message)
            setPayment(null)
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
            <h1 className="text-2xl font-semibold capitalize">{application.kind} request #{id} {application.certificate?.year}</h1>
            <p className="mt-2">{application.member.name} · {application.member.number}</p>
            <p className="text-secondary font-semibold">{stages[application.stage]} · {application.status}</p>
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
            {financial.amount_due != null && <p>Amount due · {money(financial.amount_due)} {financial.invoice}</p>}
            {financial.amount_due === 0 ? <p>This category has no fee.</p> :
                !financial.payments.length && <p>No confirmed M-Pesa payment found for this request.</p>}
            {financial.payments.map(row => <div key={row.id} className="border-t pt-3 space-y-2">
                <label className="flex items-center gap-3">
                    {paymentStage && can_review && <input type="radio" name="payment" checked={payment === row.id}
                        onChange={() => setPayment(row.id)} />}
                    <strong>{money(row.amount)} · {row.MpesaReceiptNumber}</strong>
                    {application.payment_id === row.id && <span>Confirmed</span>}
                </label>
                <p className="text-sm">{row.AccountReference} · {row.paid_at ? date(row.paid_at) : 'Recorded ' + date(row.created_at)}</p>
                {row.receipt_sent_at ? <button className="text-secondary underline" onClick={() => receipt(row)}>Download receipt</button> : <p>{row.paid_at ? 'Receipt pending' : 'Historical payment · No issued PDF on file'}</p>}
            </div>)}
            {owner && paymentStage && ['returned','pending'].includes(application.status) && financial.amount_due > 0 &&
                !financial.payments.some(row => Number(row.amount) === financial.amount_due) &&
                <details><summary className="cursor-pointer text-secondary">Make payment</summary>
                    <Pay title={application.kind === 'membership' ? 'Registration fee' : 'Annual Fees'}
                        email={application.billing_email} phone={profile.details?.phone} amount={financial.amount_due}
                        renewalYear={financial.has_renewal ? application.certificate?.year : undefined} />
                </details>}
        </section>}
        {owner && profile && !profile.details && <Link className="text-secondary underline" href="/profile">Complete your membership profile to see the fee</Link>}
        {profile && <Profile profile={profile} />}
        {can_resubmit && <section className={panel}>
            <Link className="text-secondary underline block" href="/profile">Update profile and documents</Link>
            {!paymentStage && <label className="block text-sm">
                <input type="checkbox" checked={replacePayment} onChange={event=>setReplacePayment(event.target.checked)} /> Request a new payment review
            </label>}
            <button disabled={busy} className={button+' bg-secondary text-white'} onClick={() => submit()}>Resubmit request</button>
        </section>}
        {can_review && <section className={panel}>
            <label className="block font-semibold" htmlFor="reason">Reason for correction or rejection</label>
            <textarea id="reason" rows={3} maxLength={3000} value={reason} onChange={e=>setReason(e.target.value)}
                className="w-full border rounded p-3" placeholder="Explain what the applicant needs to know." />
            <div className="flex flex-wrap gap-2">
                <button className={button+' bg-secondary text-white'} disabled={busy || !canApprove} onClick={()=>submit('approve')}>Approve</button>
                <button className={button+' border border-secondary text-secondary'} disabled={busy || !reason.trim()} onClick={()=>submit('return')}>Return for correction</button>
                <button className={button+' border border-warning text-warning'} disabled={busy || !reason.trim()} onClick={()=>submit('reject')}>Reject</button>
            </div>
        </section>}
        {!owner && !can_review && <p>A different reviewer must decide this stage.</p>}
        {failure && <p className="text-warning" role="alert">{failure}</p>}
    </div>
}

export default function Approvals() {
    const [page,setPage] = useState(1)
    const [selected,setSelected] = useState(null)
    const [notice,setNotice] = useState('')
    const {data,error,mutate} = useSWR('/approval-requests?page='+page, key => api(key))
    function close(message) {
        setNotice(message)
        setSelected(null)
        mutate()
    }
    return <main className="max-w-4xl mx-auto px-5 space-y-5 text-slate-800">
        {selected ? <>
            <button onClick={()=>close('')} className="text-secondary">← All requests</button>
            <RequestDetail id={selected} close={close} />
        </> : <>
            <h1 className="text-2xl font-semibold">Approval requests</h1>
            {notice && <p role="status">{notice}</p>}
            {error && <p role="alert">{error.message}</p>}
            {!data && !error && <p>Loading requests…</p>}
            {data?.data.length === 0 && <p>No requests to display.</p>}
            <div className="divide-y">
                {data?.data.map(row => <button key={row.id} onClick={()=>setSelected(row.id)}
                    className="flex text-left w-full flex-wrap justify-between gap-3 py-4 hover:bg-slate-50">
                    <span><strong>{row.member.name}</strong><span className="block text-sm text-slate-600 capitalize">
                        {row.kind} #{row.id} {row.certificate?.year} · {row.member.number}</span></span>
                    <span className="sm:text-right">{stages[row.stage]}<span className="block text-secondary capitalize">{row.status}</span></span>
                </button>)}
            </div>
            {data?.last_page > 1 && <div className="flex justify-between">
                <button disabled={page === 1} onClick={()=>setPage(page-1)}>Previous</button>
                <span>{page} / {data.last_page}</span>
                <button disabled={page >= data.last_page} onClick={()=>setPage(page+1)}>Next</button>
            </div>}
        </>}
    </main>
}
