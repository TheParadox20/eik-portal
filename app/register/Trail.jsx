'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useContext, useEffect, useState } from "react";
import { SignupContext } from "@/app/lib/SignupProvider";

export default function Trail(){
    let path = usePathname();
    let {Category, Paths} = useContext(SignupContext)
    let [category, _] = Category
    let [paths, setPaths] = Paths
    const steps = [
        ['Type', '/register', 'icon-[mynaui--ticket]'],
        ['Profile', '/register/profile', 'icon-[iconamoon--profile-circle-fill]'],
        ['Bio', '/register/bio', 'icon-[ic--round-fingerprint]'],
        ...(['Associate', 'Lead'].includes(category) ? [['Education', '/register/education', 'icon-[game-icons--graduate-cap]']] : []),
        ...(category === 'Lead' ? [['Experience', '/register/experience', 'icon-[mdi--worker-outline]']] : []),
        ['Requirements', '/register/requirements', 'icon-[bi--files]'],
    ].map(([title, link, icon]) => ({title, link, icon}));
    useEffect(() => { setPaths(steps.map(step => step.link)); }, [category]);
    const index = paths.indexOf(path);
    const complete = ['/register/payment', '/register/preview'].includes(path);

    return(
        <section className="flex text-xs md:text-base">
            {
                steps.map((step, i) => (
                    <Link href={step.link} key={i} className="flex-grow">
                        <div className="relative flex justify-center">
                            <div className={`absolute ${index>=i || complete?'bg-secondary':'bg-gray-300'} top-1/2 h-1 w-full`}></div>
                            <div className={`${index>=i || complete?'bg-secondary text-white':'bg-gray-300 text-gray-600'} w-14 h-14 rounded-full flex justify-center items-center`}>
                                <div className={step.icon + ' w-8 h-8'}/>
                            </div>
                        </div>
                        <p className={`text-center font-semibold ${index>=i || complete?'text-secondary':'text-gray-600'}`}>{step.title}</p>
                    </Link>
                ))
            }
        </section>
    )
}