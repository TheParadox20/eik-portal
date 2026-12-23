'use client'

import {useState} from 'react'
import {redirect} from 'next/navigation'
import useSWR from 'swr'
import useUser from '@/app/lib/hooks/useUser'
import RequestDetail, {api} from '../RequestDetail'

const stages = { payment: 'Payment confirmation', profile: 'Membership review', final: 'Registrar approval', council: 'Council approval' }

export default function Approvals() {
    const {user} = useUser()
    if (!user) return null
    if (!user.can_view_approvals) redirect(user.roles.some(role => ['individual','firm'].includes(role)) ? '/profile' : '/')
    return <ReviewQueue />
}

function ReviewQueue() {
    const [page,setPage] = useState(1)
    const [selected,setSelected] = useState(null)
    const [notice,setNotice] = useState('')
    const [filters, setFilters] = useState({status: 'pending', from: '', to: ''})
    const [exporting, setExporting] = useState(false)
    const [exportError, setExportError] = useState('')
    const invalidRange = filters.from && filters.to && filters.from > filters.to
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value))
    const path = '/approval-requests?' + query
    const {data,error,mutate} = useSWR(invalidRange ? null : path + '&page=' + page, key => api(key))

    function changeFilter(name, value) {
        setFilters(previous => ({...previous, [name]: value}))
        setPage(1)
        setExportError('')
        setNotice('')
    }

    async function exportRequests() {
        setExporting(true)
        setExportError('')
        try {
            const blob = await api(path + '&export=1')
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'approval-requests-' + filters.status + '.csv'
            link.click()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
        } catch (error) {
            setExportError(error.message)
        } finally {
            setExporting(false)
        }
    }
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
            <div className="flex flex-wrap items-end gap-4 text-sm">
                <label>Status
                    <select value={filters.status} onChange={event => changeFilter('status', event.target.value)}
                        className="mt-1 block rounded border border-slate-300 bg-white px-3 py-2">
                        <option value="all">All</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                    </select>
                </label>
                {['from', 'to'].map(name => <label key={name}>Submitted {name}
                    <input type="date" value={filters[name]} min={name === 'to' ? filters.from : undefined}
                        max={name === 'from' ? filters.to : undefined}
                        onChange={event => changeFilter(name, event.target.value)}
                        className="mt-1 block rounded border border-slate-300 px-3 py-2" />
                </label>)}
                <button onClick={exportRequests} disabled={exporting || invalidRange || !data?.total}
                    className="rounded border border-secondary px-4 py-2 font-semibold text-secondary disabled:opacity-50">
                    {exporting ? 'Exporting…' : 'Export CSV'}
                </button>
            </div>
            {invalidRange && <p role="alert">Choose an end date on or after the start date.</p>}
            {exportError && <p role="alert">{exportError}</p>}
            {notice && <p role="status">{notice}</p>}
            {error && <p role="alert">{error.message}</p>}
            {!invalidRange && !data && !error && <p>Loading requests…</p>}
            {data?.data.length === 0 && <p>No requests to display.</p>}
            <div className="divide-y">
                {data?.data.map(row => <button key={row.id} onClick={()=>setSelected(row.id)}
                    className="flex text-left w-full flex-wrap justify-between gap-3 py-4 hover:bg-slate-50">
                    <span><strong>{row.member.name}</strong><span className="block text-sm text-slate-600">
                        EPIK membership #{row.id} {row.certificate?.year} {row.member.number && '· ' + row.member.number}</span>
                        {row.created_at && <span className="block text-sm text-slate-500">Submitted {new Date(row.created_at).toLocaleDateString('en-KE', {timeZone: 'Africa/Nairobi', dateStyle: 'medium'})}</span>}
                    </span>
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
