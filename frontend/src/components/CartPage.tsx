import React, { useState, useMemo } from 'react';
import { Product } from '../types';
import { CartIcon, TrashIcon, LoadingSpinner, SparklesIcon } from './icons';

const apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY || "";

interface CartPageProps {
    cart: Product[];
    onRemoveFromCart: (id: number) => void;
}

const CartPage: React.FC<CartPageProps> = ({ cart, onRemoveFromCart }) => {
    const totalPrice = useMemo(() => cart.reduce((sum, item) => sum + item.price, 0), [cart]);
    const [stylingAdvice, setStylingAdvice] = useState('');
    const [isStyling, setIsStyling] = useState(false);
    const [styleError, setStyleError] = useState('');

    const getStylingAdvice = async () => {
        setIsStyling(true);
        setStylingAdvice('');
        setStyleError('');
        
        if (!apiKey) {
            setStyleError("Google AI API key is not configured. Please add it to get styling advice.");
            setIsStyling(false);
            return;
        }

        const systemPrompt = "You are a world-class fashion stylist working for Meesho. A customer has added several items to their cart. Your task is to provide them with concise, fun, and actionable styling advice. For each item, suggest one or two ways to wear it or what to pair it with. Keep the tone encouraging and trendy. Use markdown for formatting, like bullet points.";
        const userQuery = `Here are the items in my cart: ${cart.map(item => item.name).join(', ')}. What are some cool ways to style them?`;
        
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };
        
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${await response.text()}`);
            }
            const result = await response.json();
            const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
                setStylingAdvice(text);
            } else {
                throw new Error('No advice received from the stylist.');
            }
        } catch (err: any) {
            console.error("Styling advice error:", err);
            setStyleError('Sorry, our AI stylist is busy right now. Please try again in a moment.');
        } finally {
            setIsStyling(false);
        }
    };

    return (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Shopping Cart</h2>
            {cart.length === 0 ? (
                <div className="text-center py-16"><CartIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold text-gray-700">Your cart is empty</h3><p className="text-gray-500 mt-2">Browse nearby products to add items to your cart.</p></div>
            ) : (
                <>
                    <div className="space-y-4">
                        {cart.map(item => (
                            <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                                <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-md" />
                                <div className="flex-grow">
                                    <h3 className="font-bold">{item.name}</h3>
                                    <p className="text-sm text-gray-500">{item.vendor}</p>
                                </div>
                                <p className="font-bold text-lg w-24 text-right">₹{item.price.toLocaleString('en-IN')}</p>
                                <button onClick={() => onRemoveFromCart(item.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition"><TrashIcon className="w-5 h-5" /></button>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t">
                        <div className="flex justify-between items-center">
                            <span className="text-lg font-semibold text-gray-700">Total:</span>
                            <span className="text-2xl font-bold text-pink-600 ml-4">₹{totalPrice.toLocaleString('en-IN')}</span>
                        </div>

                        <div className="mt-6 text-center">
                             <button onClick={getStylingAdvice} disabled={isStyling} className="bg-pink-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-pink-700 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 w-full sm:w-auto mx-auto shadow-md">
                                {isStyling ? <><LoadingSpinner/>Generating...</> : <>✨ Get Styling Advice</>}
                            </button>
                        </div>

                        {styleError && <p className="text-red-500 text-sm mt-4 text-center">{styleError}</p>}
                        
                        {stylingAdvice && (
                            <div className="mt-6 p-4 bg-pink-50 border border-pink-200 rounded-lg">
                                <h3 className="font-bold text-lg text-pink-700 mb-2 flex items-center gap-2"><SparklesIcon className="w-5 h-5"/> AI Stylist Says...</h3>
                                <div className="prose prose-sm max-w-none text-gray-800" dangerouslySetInnerHTML={{ __html: stylingAdvice.replace(/\n/g, '<br />') }}></div>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default CartPage;