'use client'

import {useState} from 'react'
import {redirect} from 'next/navigation'
import useSWR from 'swr'
import useUser from '@/app/lib/hooks/useUser'
import RequestDetail, {api} from '../RequestDetail'

const stages = { payment: 'Payment confirmation', profile: 'Membership review', final: 'Registrar approval' }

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
