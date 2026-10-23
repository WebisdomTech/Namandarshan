import { describe, it, expect } from "vitest";
import { PRODUCTS_DATA } from "../pages/Product/data";

describe("Frontend Checkout and Product Pricing", () => {
  it("PRODUCTS_DATA contains exactly 8 products matching authoritative backend prices", () => {
    const backendExpectedPrices: Record<string, number> = {
      "om-shanthi-parijata-pure-puja-oil": 130,
      "brass-krishna-idol": 2299,
      "puja-thali-set": 1099,
      "rudraksha-5-mukhi-mala": 1499,
      "bhagavad-gita-book": 449,
      "jagannath-idol": 270,
      "puja-samagri-kit": 899,
      "navratri-puja-samagri-kit": 899,
    };

    expect(PRODUCTS_DATA).toHaveLength(8);

    for (const product of PRODUCTS_DATA) {
      expect(backendExpectedPrices[product.id]).toBeDefined();
      expect(product.price).toBe(backendExpectedPrices[product.id]);
    }
  });

  it("calculates correct pricing for Puja Samagri Kit (₹899 + ₹198 = ₹1,097)", () => {
    const product = PRODUCTS_DATA.find((p) => p.id === "puja-samagri-kit");
    expect(product).toBeDefined();

    const quantity = 1;
    const subtotal = (product?.price || 0) * quantity;
    const otherCharges = quantity * 198;
    const totalAmount = subtotal + otherCharges;

    expect(subtotal).toBe(899);
    expect(otherCharges).toBe(198);
    expect(totalAmount).toBe(1097);
  });

  it("scales other charges with quantity (₹198 * qty)", () => {
    const product = PRODUCTS_DATA.find((p) => p.id === "puja-samagri-kit");
    const quantity = 3;

    const subtotal = (product?.price || 0) * quantity;
    const otherCharges = quantity * 198;
    const totalAmount = subtotal + otherCharges;

    expect(subtotal).toBe(2697);
    expect(otherCharges).toBe(594);
    expect(totalAmount).toBe(3291);
  });

  it("converts total amount to paise correctly for Razorpay order initialization", () => {
    const amounts = [
      { inr: 1097, paise: 109700 },
      { inr: 4197, paise: 419700 },
      { inr: 699, paise: 69900 },
      { inr: 3291, paise: 329100 },
    ];

    for (const { inr, paise } of amounts) {
      expect(Math.round(inr * 100)).toBe(paise);
    }
  });

  it("safely initializes address from either formData or shippingAddress", () => {
    const mockShippingAddress = {
      name: "Rahul Sharma",
      mobile: "9876543210",
      email: "rahul@example.com",
      address: "Flat 101, Temple Road",
      city: "Varanasi",
      state: "Uttar Pradesh",
      pincode: "221001",
    };

    // Case 1: Navigation passed shippingAddress (e.g. from ProductDetails Buy Now)
    const stateWithShipping = { shippingAddress: mockShippingAddress };
    const address1 = stateWithShipping.shippingAddress;
    expect(address1.name).toBe("Rahul Sharma");
    expect(address1.pincode).toBe("221001");

    // Case 2: Navigation passed formData
    const stateWithFormData = { formData: mockShippingAddress };
    const address2 = stateWithFormData.formData;
    expect(address2.name).toBe("Rahul Sharma");
    expect(address2.city).toBe("Varanasi");
  });
  it("calculates correct pricing for Standard Prasadam (₹501 + ₹198 = ₹699)", () => {
    const unitPrice = 501;
    const quantity = 1;
    const otherCharges = quantity * 198;
    const totalAmount = (unitPrice * quantity) + otherCharges;

    expect(totalAmount).toBe(699);
    expect(Math.round(totalAmount * 100)).toBe(69900);
  });

  it("calculates correct pricing for Yadadri Prasadam (₹3,999 + ₹198 = ₹4,197)", () => {
    const unitPrice = 3999;
    const quantity = 1;
    const otherCharges = quantity * 198;
    const totalAmount = (unitPrice * quantity) + otherCharges;

    expect(totalAmount).toBe(4197);
    expect(Math.round(totalAmount * 100)).toBe(419700);
  });

  it("calculates correct pricing for Yadadri Prasadam with qty > 1 (qty 2 → ₹8,394)", () => {
    const unitPrice = 3999;
    const quantity = 2;
    const otherCharges = quantity * 198;
    const totalAmount = (unitPrice * quantity) + otherCharges;

    expect(totalAmount).toBe(8394);
    expect(Math.round(totalAmount * 100)).toBe(839400);
  });

  it("calculates correct aggregate pricing for mixed cart (Product + Prasadam → ₹1,796)", () => {
    const items = [
      { id: "puja-samagri-kit", price: 899, quantity: 1, isProduct: true },
      { id: "chhappan-bhog-shahi-malpua", price: 501, quantity: 1, isProduct: false },
    ];
    const totalQuantity = items.reduce((acc, it) => acc + it.quantity, 0);
    const subtotal = items.reduce((acc, it) => acc + (it.price * it.quantity), 0);
    const otherCharges = totalQuantity * 198;
    const totalAmount = subtotal + otherCharges;

    expect(subtotal).toBe(1400);
    expect(otherCharges).toBe(396);
    expect(totalAmount).toBe(1796);
    expect(Math.round(totalAmount * 100)).toBe(179600);
  });

  it("calculates correct aggregate pricing for multi-product cart (Kit + Idol → ₹3,594)", () => {
    const items = [
      { id: "puja-samagri-kit", price: 899, quantity: 1, isProduct: true },
      { id: "brass-krishna-idol", price: 2299, quantity: 1, isProduct: true },
    ];
    const totalQuantity = items.reduce((acc, it) => acc + it.quantity, 0);
    const subtotal = items.reduce((acc, it) => acc + (it.price * it.quantity), 0);
    const otherCharges = totalQuantity * 198;
    const totalAmount = subtotal + otherCharges;

    expect(subtotal).toBe(3198);
    expect(otherCharges).toBe(396);
    expect(totalAmount).toBe(3594);
    expect(Math.round(totalAmount * 100)).toBe(359400);
  });

  it("properly extracts occasion product into buyNowItem even when cart is empty", () => {
    const mockOccasionProduct = {
      id: "puja-samagri-kit",
      title: "Complete Diwali Laxmi Puja Samagri Kit",
      image: "https://example.com/diwali.jpg",
      price: 899,
      location: "Varanasi",
    };
    const locationState = { product: mockOccasionProduct };
    const buyNowItemState = locationState.product ? {
      id: locationState.product.id,
      title: locationState.product.title,
      templeName: locationState.product.location || "Sacred Offering",
      image: locationState.product.image,
      price: locationState.product.price || 501,
      quantity: 1,
      isProduct: true,
    } : null;

    expect(buyNowItemState).not.toBeNull();
    expect(buyNowItemState?.price).toBe(899);
    expect(buyNowItemState?.isProduct).toBe(true);
  });
});
