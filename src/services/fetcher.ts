'use server'

import { fetcherRequest } from "@/types"
const baseUrl = process.env.BASE_URL

export const Fetch = async (
    { data, url, method, cache }: fetcherRequest
): Promise<boolean> => {
    const bearer = process.env.BEARER_TOKEN || ''

    try {
        const result = await fetch(baseUrl + url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${bearer}`
            },
            body: JSON.stringify({
                secret: process.env.SECRET_TOKEN,
                data
            }),
            cache
        } as RequestInit)
        const response = await result.text()
        if (result?.ok) {
            console.log('ok')
            return true
        } else {

            console.error(response)
            return false
        }
    } catch (e) {
        console.log(e)
        return false
    }




}

export const fetchTes = async() => {
    const response = await fetch(baseUrl + '/api/tes')
    const result = await response.text()
    console.log(result)
}