import { ExclamationTriangleIcon } from "@heroicons/react/24/outline"
import { deleteData } from "@/app/lib/data";


export default function Delete({control, event, mutate}){
    let submit = e=>{
        e.preventDefault();
        deleteData(() => { mutate(); control('') }, {}, `/conferences/${event.id}`)

    }

    return(
    <div className="bg-white w-[80%] md:w-1/2 lg:w-[40vw] 2xl:w-[50vw] py-1 px-4 rounded-lg">
        <div className="flex flex-col items-center justify-center gap-y-4 my-4">
            <div className="bg-warning bg-opacity-20 rounded-full p-4">
                <ExclamationTriangleIcon className="w-8 h-8 text-warning"/>
            </div>
            <span className="text-warning font-bold">Delete Conference</span>
        </div>
        <p className="my-8 text-center text-sm">
        Delete {event.Name} and its event roles? Events with attendees cannot be deleted.
        </p>
        <div className="flex w-full justify-between gap-4 my-4 text-xs md:text-sm">
            <button className="py-2 px-4 w-[50%] whitespace-nowrap rounded-md font-semibold bg-warning text-white" onClick={e=>submit(e)}>Yes, Delete Conference</button>
            <button className="border-2 py-2 px-4 w-[50%] whitespace-nowrap rounded-md font-semibold" onClick={e=>control('')}>Cancel</button>
        </div>
    </div>
    )
}