export type ClientTitle = 'Mr' | 'Mrs' | 'Miss' | 'Dr' | 'Rev';

export interface Client {
    _id?: string,
    title: ClientTitle,
    initials: string,
    lastName: string,
    fullName: string,
    email?: string,
    mobile: string,
    address?: string,
    residentialAddress?: string,
    nic?: string,
    birthdate: string,
    agreements?: string [],
    createdAt?: string,
    updatedAt?: string,
}