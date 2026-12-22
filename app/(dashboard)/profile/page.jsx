'use client'
import { useSearchParams } from "next/navigation";
import useUser from "@/app/lib/hooks/useUser";
import Spinner from "@/app/ui/Spinner";
import Individual from "./Individual";
import Firm from "./Firm";
import MyApplications from "./MyApplications";

export default function Page(){
    const { user, isLoading, isError } = useUser()
    let params = useSearchParams();
    let id = params.get('id') || user?.id;
    let account_type = params.get('account_type') ?? params.get('role') ?? user?.account_type;

    if (isLoading) return <Spinner />
    if (isError) return <>contact admin at <a href="mailto:developers@eik.co.ke">developers@eik.co.ke</a></>


    return(
        <>
        {Number(id) === user?.id && <MyApplications />}
        {(account_type=='Individual') &&<Individual id={id} account_type={account_type} self={Number(id) === user.id} renewalYear={user.renewal_year}/>}
        {(account_type=='Firm') && <Firm id={id} account_type={account_type} self={Number(id) === user.id} renewalYear={user.renewal_year}/>}
        </>
    )
}