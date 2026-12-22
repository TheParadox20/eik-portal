import {useState} from 'react'
import {mutate} from 'swr'
import {putData} from '@/app/lib/data'

export default function StartProfile({member}) {
    const firm = member.account_type === 'Firm'
    const categories = firm ? ['Firm','Corporate'] : ['Student','Associate','Lead','Affiliate','Fellow','Honorary']
    const [category, setCategory] = useState('')
    const [kra, setKra] = useState('')

    function submit(event) {
        event.preventDefault()
        const payload = firm ? {firm:{category,kra}} : {individual:{category}}
        putData(() => mutate(key => Array.isArray(key) && key[0] === '/profile'),
            payload, (firm ? '/firms/' : '/members/') + member.id)
    }

    return <form className="space-y-5 max-w-md mx-auto p-6 bg-white rounded-lg" onSubmit={submit}>
        <h1 className="text-xl font-semibold">Complete your membership profile</h1>
        <label className="block">Membership category
            <select required className="block w-full border rounded p-2" value={category} onChange={event=>setCategory(event.target.value)}>
                <option value="">Select a category</option>
                {categories.map(name=><option key={name}>{name}</option>)}
            </select>
        </label>
        {firm && <label className="block">Firm KRA PIN
            <input required className="block w-full border rounded p-2" value={kra} onChange={event=>setKra(event.target.value)} />
        </label>}
        <button className="bg-primary text-white px-4 py-2 rounded">Continue to profile</button>
    </form>
}
