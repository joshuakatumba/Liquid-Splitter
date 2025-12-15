export interface Beneficiary {
    address: string;
    label: string;
    percent: number | string;
}

export interface Profile {
    id: number;
    name: string;
    address: string;
    beneficiaries: Beneficiary[];
}
