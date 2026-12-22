'use client'
import { putData } from "@/app/lib/data";

import { useState, useRef, useEffect } from "react"
import { useParams, useSearchParams } from "next/navigation";
import useSWR from 'swr';
import Spinner from '@/app/ui/Spinner';
import { postData, postFile, fetcher } from "@/app/lib/data";
import Overlay from "@/app/ui/overlay";
import File from "@/app/ui/File";

function Roles({conference}){
    const [files, setFiles] = useState([]);
    const [active, setActive] = useState(0);
    const [className, setClassName] = useState({
        name: {
            color: '#587d33',
            fontFamily: 'DancingScript',
            fontSize: '75px',
            position: 'absolute',
            top: '240px',
        },
        number: {
            color: '#78a330',
            fontSize: '22px',
            lineHeight: '18px',
            position: 'absolute',
            bottom: '3%',
            right: '5%',
            fontFamily: 'Times New Roman, Times, serif',
        },
        info: {
            display: 'none',
            width: '75%',
            textAlign: 'center',
            position: 'absolute',
            top: '390px',
            left: '220px',
        },
        date: {
            display: 'none',
            width: '100%',
            textAlign: 'center',
            position: 'absolute',
            bottom: '105px',
            fontSize: '18px',
            lineHeight: '28px',
        },
        qrData: {
            position: 'absolute',
            bottom: '10%',
            right: '5%',
        }
    });

    const { data, error, isLoading } = useSWR([`/conferences/${conference?.id}/roles`,{}], fetcher)

    const change = (e,next)=>{
        e.preventDefault();
        if(next){
            //next
            setActive(data?.data?.length-1==active?0:active+1)
        } else{
            //back
            setActive(active==0?0:active-1)
        }
    }

    const submit = (e)=>{
        e.preventDefault();
        // Convert nested className fields to a flat string/object structure to avoid [object Object]
        // For simplicity, serialize to JSON. Backend should handle or parse as needed.
        postFile(
            (response)=>{
                if(response.success){
                    putData(
                        (response)=>{
                            if(response.success){
                                change(e,true);
                            }
                        },
                        {
                            certificate_view_id: response?.data?.id,
                        },
                        `/conferences/${conference.id}/roles/${data?.data?.[active]?.id}`
                    )
                }
            },
            files[0],
            {
                ...Object.keys(className).reduce((acc, key) => {
                  acc[key] = typeof className[key] === 'object'
                    ? JSON.stringify(className[key])
                    : className[key];
                  return acc;
                }, {}),
            },
            `/certificate-views`
        )
    }

    if (isLoading) return <Spinner/>
    if (error) return <p className="bg-white p-5">Error when fetching conference {conference?.name} roles</p>

    return(
        <div className="bg-white p-5 min-w-[33vw] max-w-[60vw] max-h-[80vh] overflow-y-auto large-scroll rounded-lg">
            <h5 className="text-lg text-center font-semibold my-5">Certificate Templates for {conference?.Name}</h5>

            <h6 className="text-sm font-semibold mb-4">Role: {data?.data?.[active]?.Name}</h6>

            {/* View to edit className state properties */}
            <div className="mb-5 bg-gray-50 p-4 rounded-md border">
                <h6 className="font-semibold mb-3 text-xs text-gray-600">Certificate Properties per Role</h6>
                {Object.keys(className).map((roleKey) => (
                  <div key={roleKey} className="mb-4">
                    <div className="font-bold text-sm mb-2 capitalize">{roleKey}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {className[roleKey] && typeof className[roleKey] === 'object' && Object.keys(className[roleKey]).map((propKey) => (
                        <div key={propKey} className="flex items-center gap-2">
                          <label className="text-xs w-28 capitalize" htmlFor={`input-${roleKey}-${propKey}`}>{propKey}</label>
                          <input
                            id={`input-${roleKey}-${propKey}`}
                            type={typeof className[roleKey][propKey] === "number" ? "number" : "text"}
                            className="border px-2 py-1 rounded text-xs flex-1"
                            value={className[roleKey][propKey] ?? ""}
                            onChange={e => {
                              let val = e.target.value;
                              if (typeof className[roleKey][propKey] === "number") {
                                val = Number(val);
                                if (isNaN(val)) val = 0;
                              }
                              setClassName(prev => ({
                                ...prev,
                                [roleKey]: {
                                  ...prev[roleKey],
                                  [propKey]: val
                                }
                              }));
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>

            <File files={files} setFiles={setFiles} type={'image'}/>

            <div className="flex justify-between items-center mt-7">
                <button className="" onClick={e=>submit(e)}>Submit</button>

                <div className="flex items-center gap-5">
                    <button onClick={e=>change(e,false)} className="">Back</button>
                    <button onClick={e=>change(e,true)}  className="">Next</button>
                </div>
            </div>
        </div>
    )
}

export default function CreateConferencePage(){
    const {action} = useParams();
    const searchParams = useSearchParams();
    const id = searchParams.get('id');

    const [name, setName] = useState();
    const [role, setRole] = useState();
    const [start, setStart] = useState();
    const [end, setEnd] = useState();
    const [roles, setRoles] = useState([]);
    const [overlay, setOverlay] = useState('');

    let conferenceRef = useRef({});

    const { data:conference } = useSWR(id ? [`/conferences/${id}`,{}] : null, fetcher,{
        errorRetryInterval:600000000
    })

    useEffect(()=>{
        console.log(conference)
        if(conference && conference?.success){
            setName(conference?.data?.Name);
            setStart(conference?.data?.StartDate);
            setEnd(conference?.data?.EndDate);
            const r = conference?.data?.roles?.map((rol)=>rol?.Name)
            setRoles(r)
        }
    },[conference])

    const submit = (e)=>{
        e.preventDefault();
        const saveConference = conference?.success ? putData : postData;
        saveConference(
            (response)=>{
                if(response.success)
                postData(
                    (r)=>{
                        if(r.success){
                            conferenceRef.current = response?.data
                            setOverlay('roles')
                        }
                    },
                    {roles},
                    `/conferences/${response?.data?.id}/roles`
                )
            },
            {name,role,start,end},
            conference?.success ? `/conferences/${conference.data.id}` : '/conferences'
        )
    }

    return(
        <main>
            <h2 className="mb-2 capitalize text-lg font-semibold">{action} Conference</h2>
            <input 
              type="text" name="" id="" 
              className="block py-2 px-4 rounded-lg border-2 my-3"
              placeholder="Conference Name"
              value={name}
              onChange={e=>setName(e.target.value)}
            />

            <div className="space-x-2 flex flex-wrap">
                {
                    roles.map((role,i)=>(
                        <button
                          key={i}
                          className="bg-secondary text-white text-xs flex items-center justify-center gap-1 p-2 rounded-xl"
                          onClick={e=>{
                            let r = roles.filter((rol)=>rol!=role)
                            setRoles(r)
                          }}
                        >
                            {role}
                            <span className="icon-[ion--close-outline] w-2 h-2"/>
                        </button>
                    ))
                }
            </div>

            <div className="flex gap-4 my-7">
                <input 
                  type="text" name="" id="" 
                  className="block py-2 px-4 rounded-lg border-2"
                  placeholder="Role"
                  value={role}
                  onChange={e=>setRole(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && role.trim() !== "") {
                    setRoles([...roles, role]);
                    setRole('');
                  }
                }}
                />
                <button 
                  className="bg-primary text-white px-5 py-2 rounded-lg hover:scale-105"
                  onClick={e=>{
                      setRoles([...roles,role])
                      setRole('')
                  }}
                >
                    Add Role
                </button>
            </div>

            <div className="flex my-4 gap-2">
                <div>
                    <label 
                      htmlFor="start_date"
                      className="text-sm block font-semibold"
                    >
                        Start Date
                    </label>
                    <input 
                      type="date" name="start_date" id=""
                      className="px-4 py-2 rounded-md border-2"
                      value={start}
                      onChange={e=>setStart(e.target.value)}
                    />
                </div>
                <div>
                    <label 
                      htmlFor="start_date"
                      className="text-sm block font-semibold"
                    >
                        End Date
                    </label>
                    <input 
                      type="date" name="start_date" id=""
                      className="px-4 py-2 rounded-md border-2"
                      value={end}
                      onChange={e=>setEnd(e.target.value)}
                    />
                </div>
            </div>

            <button 
              className="bg-secondary text-white px-5 py-2 hover:bg-primary hover:font-semibold text-sm"
              onClick={e=>submit(e)}
            >
                Submit
            </button>

            <Overlay control={setOverlay} className={`${overlay==''?'hidden':'flex items-center justify-center'}`}>
                {
                    overlay=='roles' && <Roles conference={conferenceRef.current}/>
                }
            </Overlay>
        </main>
        // create conference: name, roles
    )
}