export interface Beneficiary {
    address: string;
    label: string;
    percent: number;
}

export interface Profile {
    id: string;
    name: string;
    address: string;
    beneficiaries: Beneficiary[];
    createdAt?: any;
    updatedAt?: any;
}
