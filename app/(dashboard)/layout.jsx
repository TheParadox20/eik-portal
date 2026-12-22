'use client'

import SideNav from "@/app/ui/sidenav";
import useUser from "@/app/lib/hooks/useUser";
import { Bars3Icon, ChevronDownIcon, LockClosedIcon, ArrowLeftEndOnRectangleIcon } from "@heroicons/react/24/outline";
import Overlay from "@/app/ui/overlay";
import ChangePassword from "../ui/Password";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { load, remove } from '@/app/lib/storage';
import Spinner from "@/app/ui/Spinner";

export default function Layout({children}){
    let [showMenu, setShowMenu] = useState(false);
    let [showOverlay, setShowOverlay] = useState(false);
    let [overlay, setOverlay] = useState('');
    let [showOptions, setShowOptions] = useState(false);
    let router = useRouter();
    const pathname = usePathname()
    const eventEditor = /^\/(trainings|conference)\/(create|modify)(\/|$)/.test(pathname)

    const { user, isError, mutate } = useUser()

    function logout() {
        fetch(process.env.NEXT_PUBLIC_API_URL + '/session', {
            method: 'DELETE', keepalive: true,
            headers: {Authorization: 'Bearer ' + load('token'), Accept: 'application/json'},
        }).catch(() => {})

        remove('token');
        window.location.replace('/login');
    }

    useEffect(()=>{
        if (overlay=='') setShowOverlay(false)
        else setShowOverlay(true)
    },[overlay])

    useEffect(() => {
        if (user === null) router.replace('/login');
    }, [user, router]);

    if (isError) return (
        <div role="alert" className="p-6">
            Unable to load your account. <button className="underline" onClick={() => mutate()}>Retry</button>
        </div>
    );
    if (!user) return <Spinner />;

    return(
        <div className="flex">
            <div className={`h-screen overflow-y-auto fixed pt-4 bg-white ${showMenu?'-translate-x-0 z-10':'-translate-x-96'} lg:translate-x-0`}>
                <SideNav control={setShowMenu} user={user} onLogout={logout}/>
            </div>
            <div onClick={e=>{showMenu?setShowMenu(false):null}} className="w-[100%] no-scroll lg:w-[80%] absolute right-0 lg:mr-10 2xl:mr-20 overflow-y-auto">
                <header className="flex justify-between right-0 mt-4 md:my-6 md:mb-12 2xl:mb-20">
                    <div className="ml-4">
                        <Bars3Icon onClick={e=>setShowMenu(true)} className="w-8 h-8 lg:hidden block"/>
                    </div>
                    <div className="flex mr-4 relative">
                        <img className="w-6 h-6 rounded-full" src={user.photo?user.photo:'/profile.svg'} alt="" />
                        <span className="min-w-[2px] min-h-6 h-max bg-tertiary mx-4"></span>
                        <button className="flex items-center" onClick={e=>setShowOptions(!showOptions)}>
                            {
                                user.name &&
                                <span className="mx-4 lg:text-xs 2xl:text-base">{user.name.split(' ')[0]}</span>
                            }
                            <ChevronDownIcon className="w-6 h-6"/>
                        </button>
                    </div>
                    <div className={`border-2 text-sm bg-white py-2 px-4 absolute right-4 2xl:right-32 top-12 md:top-14 ${showOptions?'block':'hidden'}`} onClick={e=>setShowOptions(false)}>
                        <button className="flex items-center border-b-2 whitespace-nowrap py-2" onClick={e=>setOverlay('password')}>
                            <LockClosedIcon className="w-6 h-6 mr-2"/>
                            Change Password
                        </button>
                        <button className="flex items-center text-warning py-2" onClick={logout}>
                            <ArrowLeftEndOnRectangleIcon className="w-6 h-6 mr-2"/>
                            Logout
                        </button>
                    </div>
                </header>

                {eventEditor && !user.permissions.includes('events.manage')
                    ? <p role="alert">You need event management access to edit events.</p>
                    : children}

                <Overlay control={setOverlay} className={`${showOverlay?'flex items-center justify-center':'hidden'}`} >
                    {overlay === 'password' && <ChangePassword control={setOverlay} />}
                </Overlay>

                <footer className="my-10"></footer>
            </div>
        </div>
    )
}