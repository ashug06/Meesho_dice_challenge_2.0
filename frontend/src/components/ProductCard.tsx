import React from 'react';
import { Product } from '../types';
import { CartIcon, FastDeliveryIcon, PickupIcon } from './icons';

interface ProductCardProps {
    product: Product;
    onAddToCart: (product: Product) => void;
    isInCart: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, isInCart }) => (
    <div className="border rounded-lg overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col">
        <div className="relative">
            <img src={product.image} alt={product.name} className="w-full h-64 object-cover" />
            <div className="absolute top-2 right-2 flex gap-2">
                {product.fulfillment.includes('fast-delivery') && <div className="bg-white p-1.5 rounded-full shadow-md" title="Fast Delivery Available"><FastDeliveryIcon className="w-5 h-5 text-pink-500" /></div>}
                {product.fulfillment.includes('pickup') && <div className="bg-white p-1.5 rounded-full shadow-md" title="In-Store Pickup Available"><PickupIcon className="w-5 h-5 text-blue-500" /></div>}
            </div>
        </div>
        <div className="p-4 flex flex-col flex-grow">
            <h3 className="font-bold text-lg">{product.name}</h3>
            <p className="text-sm text-gray-600">by {product.vendor}</p>
            <p className="font-bold text-xl my-2">₹{product.price.toLocaleString('en-IN')}</p>
            <div className="text-xs text-gray-500 space-y-1">
                <p><span className="font-semibold">Address:</span> {product.address}</p>
                <p className="font-bold text-green-600">{product.deliveryTime}</p>
            </div>
            <div className="mt-2 pt-2 border-t">
                <p className="text-sm font-bold text-pink-600">{product.distance?.toFixed(2)} km away</p>
            </div>
            <div className="mt-4 flex-grow flex items-end">
                <button onClick={() => onAddToCart(product)} disabled={isInCart} className="w-full bg-pink-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-pink-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    <CartIcon className="w-5 h-5" />
                    {isInCart ? 'Added to Cart' : 'Add to Cart'}
                </button>
            </div>
        </div>
    </div>
);

export default ProductCard;