import React from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useCart } from "@/context/CartContext";
import { Plus, Minus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import cartBg from "@/assets/home-decor/cart-bg.webp";

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, cartSubtotal, cartTotalCount } = useCart();
  const navigate = useNavigate();

  // Pricing formula matches backend for Prasadams
  const packagingFee = cartItems.length > 0 ? cartTotalCount * 99 : 0;
  const deliveryFee = cartItems.length > 0 ? 99 : 0;
  const totalAmount = cartSubtotal + packagingFee + deliveryFee;

  const handleCheckout = () => {
    // If the cart has items, we just navigate to checkout.
    // The checkout page will read from the CartContext.
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Header />
      <main className="flex-grow pt-56 md:pt-64 pb-24 relative overflow-hidden">
        {/* Figma "KART" night-ghat artwork behind the page title, fading into the page */}
        <div aria-hidden="true" className="pointer-events-none select-none absolute top-0 left-0 w-full h-[560px] md:h-[640px]">
          <img src={cartBg} alt="" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[center_70%]" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0d1f]/40 via-[#0b0d1f]/30 to-stone-50" />
        </div>

        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="text-center md:text-left mb-10">
            <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white drop-shadow-md mb-3">
              Your Cart
            </h1>
            <p className="text-white/85 text-lg drop-shadow">Review your items before checkout</p>
          </div>

          {cartItems.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] border border-white/50 p-12 text-center shadow-xl ring-1 ring-stone-900/5">
              <div className="mx-auto w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mb-6">
                <ShoppingBag className="w-12 h-12 text-orange-400" />
              </div>
              <h2 className="text-2xl font-bold text-stone-900 mb-3">Your Cart is Empty</h2>
              <p className="text-stone-600 mb-8 max-w-md mx-auto">
                Add your favorite Prasadam to your cart and continue shopping for divine blessings.
              </p>
              <Link
                to="/prasadam"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
              >
                Explore Prasadam
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
              {/* Cart Items List */}
              <div className="lg:w-2/3 space-y-6">
                {cartItems.map((item) => (
                  <div key={item.id} className="bg-white/80 backdrop-blur-xl rounded-[2rem] border-2 border-stone-100/80 p-6 md:p-8 shadow-lg hover:shadow-xl hover:border-orange-200 transition-all flex flex-col md:flex-row gap-8 group">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full md:w-40 h-40 object-cover rounded-2xl shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-4">
                          <h3 className="font-bold text-xl text-stone-900 leading-tight">
                            {item.title}
                          </h3>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="w-10 h-10 rounded-full bg-stone-50 flex items-center justify-center text-stone-400 hover:text-red-500 hover:bg-red-50 transition-all shrink-0"
                            title="Remove from cart"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                        <p className="text-stone-500 font-medium mt-2">{item.templeName}</p>
                      </div>

                      <div className="flex items-center justify-between mt-6">
                        <div className="flex items-center border-2 border-stone-100 rounded-xl bg-stone-50 overflow-hidden shadow-sm">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="p-3 text-stone-500 hover:bg-white hover:text-orange-600 transition-colors"
                          >
                            <Minus className="w-5 h-5" />
                          </button>
                          <span className="w-12 text-center font-bold text-lg text-stone-900 border-x-2 border-stone-100 bg-white py-2">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-3 text-stone-500 hover:bg-white hover:text-orange-600 transition-colors"
                          >
                            <Plus className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="font-extrabold text-2xl text-stone-900">
                          ₹{item.price * item.quantity}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Details Sidebar */}
              <div className="lg:w-1/3">
                <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] border border-white/50 p-8 shadow-2xl sticky top-48 ring-1 ring-stone-900/5">
                  <h3 className="font-display text-2xl font-bold text-stone-900 mb-8 border-b border-stone-100 pb-4">
                    Price Details
                  </h3>
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex justify-between text-stone-600 font-medium">
                      <span>Items ({cartTotalCount})</span>
                      <span className="text-stone-900">₹{cartSubtotal}</span>
                    </div>
                    <div className="flex justify-between text-stone-600 font-medium">
                      <span>Packaging & Handling</span>
                      <span className="text-stone-900">₹{packagingFee}</span>
                    </div>
                    <div className="flex justify-between text-stone-600 font-medium">
                      <span>Delivery Fee</span>
                      <span className="text-stone-900">₹{deliveryFee}</span>
                    </div>
                  </div>
                  
                  <div className="border-t-2 border-dashed border-stone-200 pt-6 mb-8">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-stone-900 text-xl">Total Amount</span>
                      <span className="font-extrabold text-3xl text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">₹{totalAmount}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    className="w-full h-16 rounded-2xl text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-xl shadow-orange-500/30 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange-500/40 flex items-center justify-center gap-2"
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-6 h-6" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Cart;
