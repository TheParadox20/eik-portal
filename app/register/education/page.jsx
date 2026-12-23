'use client'

import { useContext } from 'react'
import { SignupContext } from '@/app/lib/SignupProvider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Institutions } from '@/app/ui/Input'

export default function EducationPage(){
    let {Education, Paths} = useContext(SignupContext);
    let [institutions, setInstitutions] = Education;
    let [paths] = Paths;

    const router = useRouter();
    const next = paths[paths.indexOf('/register/education') + 1] || '/register/payment';

    return(
        <form className='min-h-[60vh] p-10' onSubmit={event => { event.preventDefault(); router.push(next); }}>
            <h3 className='mb-7 text-secondary text-lg 2xl:text-xl'>Education</h3>
            <Institutions data={institutions} setData={setInstitutions}/>

            <div className="flex justify-between mt-8">
                <Link href={'/register/bio'} className='flex items-center gap-1'>
                    <span className='icon-[grommet-icons--previous] w-5 h-5'/>
                    Previous
                </Link>
                <button type="submit" className="flex items-center gap-2 bg-primary text-white hover:bg-secondary px-10 py-2 rounded-md">
                    {next === '/register/payment' ? 'Payment' : 'Next'}
                    <span className="icon-[tabler--player-track-next-filled] w-5 h-5"/>
                </button>
            </div>
        </form>
    )
}