import useSWR from "swr";
import { fetcher } from "@/app/lib/data";
import { popupE } from "../trigger";
export default function useProfile (id, account_type) {
    const params = id ? {id, account_type} : {}
    const { data:profile, error:profileError, isLoading:profileLoading } = useSWR(['/profile',params], fetcher, {revalidateIfStale: false})
    const { data:requirements, error:requirementsError, isLoading:requirementsLoading } = useSWR(['/files/requirements',params], fetcher, {revalidateIfStale: false})
    const { data:photo, error:photoError, isLoading:photoLoading } = useSWR(['/files/profile',params], fetcher, {revalidateIfStale: false})
    const { data:training, error:trainingError, isLoading:trainingLoading } = useSWR(['/training/attended',params], fetcher, {revalidateIfStale: false})
    const { data:conferences, error:conferencesError, isLoading:conferencesLoading } = useSWR(['/conference/attended',params], fetcher, {revalidateIfStale: false})
    const { data:groups, error:groupsError, isLoading:groupsLoading } = useSWR(['/groups',{}], fetcher)

    if (profileError || requirementsError || photoError || trainingError || groupsError) popupE('error', 'Error', 'Server Error')

    return {
        data: {
            ...profile, 
            requirements:requirements, 
            photo: photo,
            trainings: training,
            twgs: groups?.data,
            conferences: conferences?.data
        },
        isLoading: profileLoading || requirementsLoading || photoLoading || trainingLoading || groupsLoading || conferencesLoading,
        isError: profileError || requirementsError || photoError || trainingError || groupsError || conferencesError
    }
}