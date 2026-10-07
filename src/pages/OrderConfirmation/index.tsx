import React from 'react';
import { useLocation, Link, Navigate } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { CheckCircle2, ChevronRight, Package, MapPin } from 'lucide-react';

const OrderConfirmation = () => {
  const location = useLocation();
  const { order, address, prasadam } = location.state || {};

  if (!order) {
    return <Navigate to="/product" replace />;
  }

  const displayItem = prasadam || {
    title: "NamanKart Devotional Essentials",
    templeName: "NamanKart",
    image: "https://cycle.in/cdn/shop/files/Puja-Oil-800x800.webp?v=1708682666",
  };

  const handleWhatsApp = () => {
    const itemTitle = displayItem.title || displayItem.name || "NamanKart Order";
    const custName = address?.name || "Devotee";
    const bookingId = order._id || "N/A";
    const message = `Namaste 🙏\n\nI have completed my order.\n\n*Name:* ${custName}\n*Item:* ${itemTitle}\n*Booking ID:* ${bookingId}\n\nPlease confirm my order and provide delivery tracking details.`;
    window.open(`https://api.whatsapp.com/send/?phone=918796973199&text=${encodeURIComponent(message)}&type=phone_number&app_absent=0`, '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Header />
      <main className="flex-grow pt-40 md:pt-48 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          
          <div className="bg-white rounded-3xl shadow-xl border border-stone-100 overflow-hidden">
            {/* Header Success Section */}
            <div className="bg-green-50 p-8 md:p-12 text-center border-b border-green-100">
              <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-stone-900 mb-4">
                Order Confirmed! 🎉
              </h1>
              <p className="text-stone-600 text-lg">
                Your order {displayItem.templeName || displayItem.brand ? `from ${displayItem.templeName || displayItem.brand}` : ''} is on the way.
              </p>
              <p className="text-stone-900 font-bold mt-2">
                Order ID: #{order._id?.slice(-8).toUpperCase() || "N/A"}
              </p>
            </div>

            <div className="p-8 md:p-12 space-y-12">
              
              <div className="grid md:grid-cols-2 gap-8">
                {/* Order Summary */}
                <div className="space-y-6">
                  <h3 className="font-bold text-stone-900 text-xl flex items-center gap-2">
                    <Package className="w-6 h-6 text-orange-600" />
                    Order Details
                  </h3>
                  <div className="bg-stone-50 rounded-2xl p-6 border border-stone-200">
                    <div className="flex gap-4 items-center">
                      {displayItem.image && (
                        <img
                          src={displayItem.image}
                          alt={displayItem.title || displayItem.name}
                          className="w-20 h-20 rounded-xl object-contain bg-white p-1 border shadow-sm shrink-0"
                        />
                      )}
                      <div>
                        <p className="font-bold text-stone-900 text-lg">
                          {displayItem.title || displayItem.name}
                        </p>
                        <p className="text-stone-500 text-sm mt-1">
                          {displayItem.templeName || displayItem.brand || "NamanKart"}
                        </p>
                        <p className="font-bold text-orange-600 mt-2">
                          Qty: {order.quantity || 1}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Address */}
                {address && (
                  <div className="space-y-6">
                    <h3 className="font-bold text-stone-900 text-xl flex items-center gap-2">
                      <MapPin className="w-6 h-6 text-orange-600" />
                      Delivery To
                    </h3>
                    <div className="bg-stone-50 rounded-2xl p-6 border border-stone-200 h-full">
                      <p className="font-bold text-stone-900 text-lg">{address.name}</p>
                      <p className="text-stone-600 mt-2 leading-relaxed">{address.address}</p>
                      <p className="text-stone-600">{address.city}, {address.state} - {address.pincode}</p>
                      <p className="text-stone-900 font-medium mt-4">Mobile: {address.mobile}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-stone-100 pt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleWhatsApp}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                  Track on WhatsApp
                </button>
                <Link
                  to="/product"
                  className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold py-4 px-8 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  Explore More Products
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>

            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default OrderConfirmation;
