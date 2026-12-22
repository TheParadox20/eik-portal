import {useState} from 'react'
import useSWR from 'swr'
import RequestDetail, {api} from '../RequestDetail'

export default function MyApplications() {
    const [page, setPage] = useState(1)
    const [selected, setSelected] = useState(null)
    const [notice, setNotice] = useState('')
    const {data, error, mutate} = useSWR('/approval-requests?mine=1&page=' + page, key => api(key))

    function close(message = '') {
        setSelected(null)
        setNotice(message)
        mutate()
    }

    if (error) return <p role="alert">Unable to load your applications. <button onClick={() => mutate()}>Retry</button></p>
    if (!data?.data.length) return null

    return <section className="mx-2 mb-6 space-y-3 rounded-lg border p-4">
        <h2 className="text-lg font-semibold">My applications</h2>
        {notice && <p role="status">{notice}</p>}
        {selected ? <>
            <button className="text-secondary underline" onClick={() => close()}>Back to my applications</button>
            <RequestDetail id={selected} close={close} personal />
        </> : <>
            {data.data.map(row => <button key={row.id} onClick={() => setSelected(row.id)}
                className="flex w-full justify-between gap-3 border-t pt-3 text-left">
                <span className="capitalize">{row.kind} {row.certificate?.year} · {row.status === 'returned' ? 'Correction requested' : row.status}</span>
                <span className="text-secondary underline">View details</span>
            </button>)}
            {data.last_page > 1 && <div className="flex justify-between">
                <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span>{page} / {data.last_page}</span>
                <button disabled={page >= data.last_page} onClick={() => setPage(page + 1)}>Next</button>
            </div>}
        </>}
    </section>
}
