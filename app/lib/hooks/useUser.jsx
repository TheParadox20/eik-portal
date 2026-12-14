import useSWR from "swr";
import { fetcher } from "@/app/lib/data";
import { load } from "@/app/lib/storage";

async function loadCurrentUser([endpoint, parameters]) {
    const token = load('token');
    if (!token) return null;

    try {
        const data = await fetcher([endpoint, parameters, token], { throwOnError: true });
        if (!data?.user) throw new Error('Unable to load your account.');
        return data.user;
    } catch (error) {
        if (error.status === 401) return null;
        throw error;
    }
}

export default function useUser() {
    const { data, error, isLoading, mutate } = useSWR(['/user', {}], loadCurrentUser, {
        errorRetryInterval: 10000,
    });

    return { user: data, isLoading, isError: error, mutate };
}
