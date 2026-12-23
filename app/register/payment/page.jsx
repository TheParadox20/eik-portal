'use client'

import { useContext, useEffect } from 'react'
import Link from 'next/link';
import { membership, signupFee, SIGNUP_FEE } from '@/app/lib/instructions';
import Pay from '@/app/ui/Pay'
import { SignupContext } from "@/app/lib/SignupProvider";

export default function PaymentPage(){
    let {Category, Name, Last, Email, Phone, Practicing} = useContext(SignupContext);

    let [practicing, setPracticing] = Practicing;
    let [category, _] = Category;
    let [name, __] = Name;
    let [last, ___] = Last;
    let [email, ____] = Email;
    let [phone, _____] = Phone;

    const terms = membership(category);
    useEffect(() => { setPracticing(1); }, [setPracticing]);
    if (!terms) return <Link href="/register">Select a membership category</Link>;

    return(
        <div className='min-h-[60vh] p-10'>
            <h3 className='mb-7 text-secondary text-lg 2xl:text-xl'>Payment</h3>
            <dl className='mb-6 mx-2 max-w-sm space-y-1'>
                <div className='flex justify-between'><dt>Registration fee (one-time)</dt><dd>KES {terms.registration}</dd></div>
                <div className='flex justify-between'><dt>Annual fee</dt><dd>KES {terms.annual}</dd></div>
                <div className='flex justify-between border-t pt-1 font-semibold'><dt>Total</dt><dd>KES {signupFee(terms)}</dd></div>
            </dl>
            <Pay category={category} title={SIGNUP_FEE} description={'Registration and first annual fee'} amount={signupFee(terms)} email={email} phone={phone} name={`${name} ${last}`} />

            <div className="flex justify-between mt-8">
                <Link href={'/register/requirements'} className='flex items-center gap-1'>
                    <span className='icon-[grommet-icons--previous] w-5 h-5'/>
                    Previous
                </Link>
                <Link href={'/register/preview'} className='flex items-center gap-2 bg-primary text-white hover:bg-secondary px-2 md:px-10 py-2 rounded-md hover:font-semibold'>
                    Preview & Submit
                    <span className='icon-[tabler--player-track-next-filled] w-5 h-5'/>
                </Link>
            </div>
        </div>
    )
}