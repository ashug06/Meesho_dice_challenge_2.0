import React, { useState, useEffect, useMemo } from 'react';
import { Coords, FulfillmentFilter, Product } from '../types';
import { productData } from '../data/products';
import { haversineDistance } from '../lib/utils';
import ProductCard from './ProductCard';
import { LocationIcon } from './icons';

interface BrowsePageProps {
    onAddToCart: (product: Product) => void;
    cart: Product[];
}

const BrowsePage: React.FC<BrowsePageProps> = ({ onAddToCart, cart }) => {
    const [userCoords, setUserCoords] = useState<Coords | null>(null);
    const [distanceFilter, setDistanceFilter] = useState<number>(10);
    const [fulfillmentFilter, setFulfillmentFilter] = useState<FulfillmentFilter>('all');

    useEffect(() => {
        // Mocking location for Varanasi
        setUserCoords({ latitude: 25.3176, longitude: 82.9739 });
    }, []);

    const filteredProducts = useMemo(() => {
        if (!userCoords) return [];
        return productData
            .map(product => ({ ...product, distance: haversineDistance(userCoords, { latitude: product.lat, longitude: product.lon }) }))
            .filter(product => product.distance! <= distanceFilter)
            .filter(product => fulfillmentFilter === 'all' || product.fulfillment.includes(fulfillmentFilter))
            .sort((a, b) => a.distance! - b.distance!);
    }, [userCoords, distanceFilter, fulfillmentFilter]);

    if (!userCoords) return <div className="bg-white p-8 rounded-2xl shadow-lg text-center"><LocationIcon className="w-16 h-16 text-pink-400 mx-auto mb-4 animate-pulse" /><h3 className="text-xl font-semibold text-gray-700">Loading Products for Varanasi...</h3></div>;
    
    const FilterButton = ({ value, label }: { value: FulfillmentFilter, label: string }) => (
        <button onClick={() => setFulfillmentFilter(value)} className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${fulfillmentFilter === value ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>{label}</button>
    );

    return (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
            <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-6 gap-6">
                <h2 className="text-2xl font-bold text-gray-800">Products Near You (Varanasi)</h2>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="flex items-center gap-2">
                        <FilterButton value="all" label="All" />
                        <FilterButton value="fast-delivery" label="Fast Delivery" />
                        <FilterButton value="pickup" label="Pickup" />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <label htmlFor="distance" className="text-sm font-medium text-gray-600 whitespace-nowrap">Distance:</label>
                        <input type="range" id="distance" min="1" max="10" step="1" value={distanceFilter} onChange={(e) => setDistanceFilter(Number(e.target.value))} className="w-full sm:w-32 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-600" />
                        <span className="text-sm font-bold text-pink-600 w-12 text-center">{distanceFilter} km</span>
                    </div>
                </div>
            </div>
            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{filteredProducts.map(product => <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} isInCart={cart.some(item => item.id === product.id)} />)}</div>
            ) : (
                <div className="text-center py-16"><LocationIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-700">No Products Found</h3><p className="text-gray-500 mt-2">Try adjusting your filters or expanding the search radius.</p></div>
            )}
        </div>
    );
};

export default BrowsePage;