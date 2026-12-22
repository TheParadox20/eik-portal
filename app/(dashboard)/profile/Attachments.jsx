import { useState } from "react"
import useSWR, {useSWRConfig} from "swr"
import { XMarkIcon } from "@heroicons/react/24/outline"
import File from "@/app/ui/File";
import { deleteData, postFile, fetcher } from "@/app/lib/data";
import { popupE } from "@/app/lib/trigger";

export default function Attachments({control,id}){
    const {mutate} = useSWRConfig()
    const {data: requirements} = useSWR(['/files/requirements', id ? {id} : {}], fetcher)
    const [files, setFiles] = useState([])
    const [busy, setBusy] = useState(false)
    const refresh = () => mutate(key => Array.isArray(key) && key[0] === '/files/requirements')

    function deleteFile(e, file_id) {
        e.preventDefault()
        deleteData(refresh, {file_id, id}, '/files/requirements')
    }

    async function save(e) {
        e.preventDefault()
        setBusy(true)
        try {
            const results = await Promise.all(files.map(file =>
                postFile(() => {}, file, {title:'Docs', id}, '/files/requirements')))
            await refresh()
            setFiles(files.filter((_, i) => !results[i]?.url))
            if (results.every(row => row?.url)) {
                popupE('ok', 'Success', 'Files uploaded')
                control('')
            }
        } finally {
            setBusy(false)
        }
    }

    return(
    <div className="bg-white w-[80%] md:min-w-[33vw] py-1 px-4 rounded-lg max-h-[89%] md:max-h-fit -mt-12 overflow-y-scroll">
        <div className="flex md:mx-2 mb-4 justify-between items-center py-3 sticky -top-1 bg-white z-50 border-b-2">
            <span className="font-semibold">Attachments</span>
            <XMarkIcon className="w-8 h-8" onClick={e=>control('')} />
        </div>

        {
            Array.isArray(requirements) &&
            requirements.map((requirement, i)=>(
                <div key={i} className="flex items-center justify-between my-2">
                    <div>{requirement.name}</div>
                    <button onClick={e=>deleteFile(e,requirement.id)} className=" text-warning text-sm">Remove</button>
                </div>
            ))
        }

        <div className='mx-2 my-5'>
            <File files={files} setFiles={setFiles} type={'all'}/>
        </div>

        <div className="flex md:float-right mt-4 md:mt-12 justify-between gap-4 my-4 text-sm">
            <button disabled={busy || !files.length} onClick={e=>save(e)} className={`py-2 px-4 w-[50%] whitespace-nowrap rounded-md font-semibold bg-primary text-white`}>Save</button>
            <button className="border-2 py-2 px-4 w-[50%] whitespace-nowrap rounded-md font-semibold" onClick={e=>control('')}>Cancel</button>
        </div>
    </div>
    )
}