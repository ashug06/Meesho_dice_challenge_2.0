export type Gender = 'female' | 'male' | 'person' | 'kid';
export type Status = 'idle' | 'uploading' | 'generating' | 'success' | 'error';
export type Page = 'tryOn' | 'browse' | 'cart';
export type Fulfillment = 'fast-delivery' | 'pickup';
export type FulfillmentFilter = 'all' | Fulfillment;

export interface Product {
    id: number;
    name: string;
    image: string;
    vendor: string;
    address: string;
    price: number;
    lat: number;
    lon: number;
    distance?: number;
    fulfillment: Fulfillment[];
    deliveryTime: string;
}

export interface Coords {
    latitude: number;
    longitude: number;
}