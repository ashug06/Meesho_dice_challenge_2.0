import { useState } from 'react';
import { Page, Product } from './types';
import { MeeshoLogo, CartIcon } from './components/icons';
import TryOnPage from './components/TryOnPage';
import BrowsePage from './components/BrowsePage';
import CartPage from './components/CartPage';

export default function App() {
    const [page, setPage] = useState<Page>('tryOn');
    const [cart, setCart] = useState<Product[]>([]);

    const handleAddToCart = (productToAdd: Product) => {
        setCart(prev => prev.find(item => item.id === productToAdd.id) ? prev : [...prev, productToAdd]);
    };
    
    const handleRemoveFromCart = (productId: number) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const renderPage = () => {
        switch (page) {
            case 'tryOn': return <TryOnPage />;
            case 'browse': return <BrowsePage onAddToCart={handleAddToCart} cart={cart} />;
            case 'cart': return <CartPage cart={cart} onRemoveFromCart={handleRemoveFromCart} />;
            default: return <TryOnPage />;
        }
    };
    
    const pageTitles = { 
        tryOn: { title: "Virtual Try-On Studio", subtitle: "Upload a garment and see it on multiple models instantly!" }, 
        browse: { title: "Nearby Products", subtitle: "Discover fashion from vendors in your area" }, 
        cart: { title: "Shopping Cart", subtitle: "Review your items and proceed to checkout" } 
    };

    return (
        <div className="bg-pink-50 min-h-screen font-sans text-gray-800 flex flex-col items-center p-4 sm:p-6 md:p-8">
            <div className="w-full max-w-5xl mx-auto">
                <header className="relative text-center mb-8">
                    <div className="absolute top-0 right-0 mt-4 mr-4 z-10">
                        <button onClick={() => setPage('cart')} className="relative p-2 bg-white rounded-full shadow hover:bg-gray-100 transition">
                            <CartIcon className="w-6 h-6 text-gray-600" />
                            {cart.length > 0 && <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-pink-600 text-xs font-bold text-white">{cart.length}</span>}
                        </button>
                    </div>
                    <MeeshoLogo />
                    <h1 className="text-4xl sm:text-5xl font-bold text-pink-600">{pageTitles[page].title}</h1>
                    <p className="text-lg text-gray-600 mt-2">{pageTitles[page].subtitle}</p>
                </header>
                <nav className="flex justify-center mb-8 bg-white p-2 rounded-full shadow-md w-full max-w-sm mx-auto">
                     {(['tryOn', 'browse'] as Exclude<Page, 'cart'>[])
                        .map(p => (
                            <button 
                                key={p} 
                                onClick={() => setPage(p)} 
                                className={`w-full py-2 px-4 rounded-full text-sm font-semibold capitalize transition-all duration-300 ${page === p ? 'bg-pink-600 text-white shadow' : 'text-gray-600 hover:bg-pink-100'}`}
                            >
                                {p === 'tryOn' ? 'Virtual Try-On' : 'Nearby Products'}
                            </button>
                        ))
                     }
                </nav>
                {renderPage()}
            </div>
        </div>
    );
}