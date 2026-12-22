import {load} from './storage.js'
import { popupE } from "@/app/lib/trigger"

async function readResponse(response) {
    if (response.status === 204) return {}
    const result = await response.json()
    if (response.ok) return result
    return {error: result.error || Object.values(result.errors || {}).flat()[0] || result.message || 'Request failed'}
}

export function getData(setData,endpoint,parameters, token=load('token'), url = process.env.NEXT_PUBLIC_API_URL) {
    //map parameters to get parameter format
    let params = new URLSearchParams(parameters).toString();

    return fetch(`${url}${endpoint}?${params}`, {
    headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
    }
    })
    .then(readResponse)
    .then(data => {

        if (data.error) popupE('error', 'Error', data.error)
        else setData(data);
        if (data.message) popupE('ok', 'Success ✅', data.message)
    })
    .catch(err => {

        popupE('error', 'Error', 'Server Error')
    });
}

export function getFile(name,endpoint,parameters, token=load('token')) {
    let params = new URLSearchParams(parameters).toString();
    return fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}?${params}`, {
    headers: {
        'Authorization': `Bearer ${token}`,
    }
    })
    .then(response => response.blob())
    .then(blob => {

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
    })
    .catch(err => {

        popupE('error', 'Error', 'Server Error')
    });
}

export function postFile(setData,file,data,endpoint,token = load('token'), url = process.env.NEXT_PUBLIC_API_URL) {
    const formData = new FormData();
    formData.append(`file`, file);
    Object.keys(data).map((key,i)=>{
        formData.append(key, data[key]);
    })
    return fetch(`${url}${endpoint}`, {
        method: "POST",
        headers:{
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
        },
        body: formData
    })
        .then(readResponse)
        .then((data) => {
            if (data.error) return popupE('error', 'Error', data.error)
            if (data.message) popupE('ok', 'Success', data.message)
            setData(data);
            return data;
        })
        .catch(err => {

            popupE('error', 'Error', 'File upload Error')
        });
}

export function postData(setData,data,endpoint,token = load('token'), url = process.env.NEXT_PUBLIC_API_URL) {
    return fetch(`${url}${endpoint}`, {
        method: "POST",
        headers:{
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(readResponse)
    .then((data) => {

        if (data.error) return popupE('error', 'Error', data.error)
        if (data.message) popupE('ok', 'Success', data.message)
        setData(data);
    })
    .catch(err => {

        popupE('error', 'Error', 'Server Error')
    });
}

export function putData(setData,data,endpoint,token = load('token'), url = process.env.NEXT_PUBLIC_API_URL) {
    return fetch(`${url}${endpoint}`, {
        method: "PUT",
        headers:{
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(readResponse)
    .then((data) => {

        if (data.error) return popupE('error', 'Error', data.error)
        if (data.message) popupE('ok', 'Success', data.message)
        setData(data);
    })
    .catch(err => {

        popupE('error', 'Error', 'Server Error')
    });
}

export function deleteData(setData,data,endpoint,token = load('token'), url = process.env.NEXT_PUBLIC_API_URL) {
    return fetch(`${url}${endpoint}`, {
        method: "DELETE",
        body: JSON.stringify(data),
        headers:{
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
    }).then(readResponse)
    .then((data) => {

        if (data.error) return popupE('error', 'Error', data.error)
        if (data.message) popupE('ok', 'Success', data.message)
        setData(data);
    })
    .catch(err => {

        popupE('error', 'Error', 'Server Error')
    });
}

export async function fetcher(
    [endpoint, parameters, token = load('token'), url = process.env.NEXT_PUBLIC_API_URL],
    { throwOnError = false } = {}
) {
    const params = new URLSearchParams(parameters);
    const response = await fetch(`${url}${endpoint}?${params}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });

    if (throwOnError && !response.ok) {
        const error = new Error(`Request to ${endpoint} failed (HTTP ${response.status}).`);
        error.status = response.status;
        throw error;
    }

    return response.json();
}

export async function postFileFetcher([file,data,endpoint,token = load('token'), url = process.env.NEXT_PUBLIC_API_URL]) {
    const formData = new FormData();
    formData.append(`file`, file);
    Object.keys(data).map((key,i)=>{
        formData.append(key, data[key]);
    })
    return await fetch(`${url}${endpoint}`, {
        method: "POST",
        headers:{
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
        },
        body: formData
    })
    .then((res) => {
        if (!res.ok) {
            throw new Error('File upload Error')
        }
        return res.json();
    })
    .catch(err => {
        popupE('error', 'Error', 'File upload Error')
    });
}