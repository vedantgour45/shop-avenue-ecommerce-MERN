import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { MapPin, CreditCard, CheckCircle, ArrowLeft, Lock } from "lucide-react";
import {
  selectCartItems,
  selectCartTotal,
  clearCart,
} from "@/store/slices/cartSlice";
import { queryClient } from "@/providers/QueryProvider";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  formatCurrency,
  getErrorMessage,
  SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
} from "@/utils";
import * as api from "@/api/services";
import { showError } from "@/lib/toast";
import { useAuth } from "@/hooks/useAuth";
import CartLoader from "@/components/ui/CartLoader";
import fallbackImg from "@/assets/productFallback.png";

const addressSchema = z.object({
  recipentName: z.string().min(2, "Name is required"),
  recipentPhone: z
    .string()
    .regex(/^\d{10}$/, "Enter a valid 10-digit phone number"),
  street: z.string().min(5, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  country: z.string().min(2, "Country is required"),
  pinCode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
});

export default function CheckoutPage() {
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("address");

  const shipping =
    total > 0 && total < FREE_SHIPPING_THRESHOLD ? SHIPPING_FEE : 0;
  const grandTotal = total + shipping;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      recipentName: user?.name || "",
      country: "India",
    },
  });

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const onSubmit = async (addressData) => {
    if (items.length === 0) {
      showError("Your cart is empty");
      return;
    }

    setLoading(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) {
        showError("Payment gateway failed to load. Check internet connection.");
        setLoading(false);
        return;
      }

      const { data: orderData } = await api.createRazorpayOrder(grandTotal);
      const razorpayOrder = orderData.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "Shop Avenue",
        description: "Premium Shopping Experience",
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            setStep("verifying");
            const orderPayload = {
              items: items.map((i) => ({
                productId: i._id,
                quantity: i.quantity,
                price: i.price,
              })),
              totalAmount: grandTotal,
              address: addressData,
              paymentId: razorpayOrder.id,
            };
            await api.placeOrder(orderPayload);

            await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            dispatch(clearCart());
            queryClient.invalidateQueries({ queryKey: ["products"] });
            queryClient.invalidateQueries({ queryKey: ["product"] });
            queryClient.invalidateQueries({ queryKey: ["my-orders"] });
            setStep("success");
          } catch {
            showError("Payment verification failed. Contact support.");
          }
        },
        prefill: {
          name: addressData.recipentName,
          contact: addressData.recipentPhone,
          email: user?.email || "",
        },
        theme: { color: "#b07d1a" },
        modal: {
          ondismiss: () => {
            showError("Payment cancelled");
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        showError("Payment failed. Please try again.");
        setLoading(false);
      });
      rzp.open();
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (step === "success") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center page-enter">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="text-center max-w-md mx-auto px-4"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mb-6"
          >
            <CheckCircle className="h-12 w-12 text-emerald-500" />
          </motion.div>
          <h2 className="text-3xl font-bold font-serif text-(--text-primary) mb-3">
            Order Placed!
          </h2>
          <p className="text-(--text-secondary) mb-8">
            Your payment was successful. You'll receive a confirmation email
            shortly. Thank you for shopping with ShopAvenue!
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={() => navigate("/orders")}>View My Orders</Button>
            <Button variant="secondary" onClick={() => navigate("/products")}>
              Continue Shopping
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0 && step !== "verifying" && step !== "success") {
    navigate("/cart");
    return null;
  }

  if (step === "verifying") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center page-enter">
        <div className="text-center">
          <CartLoader />
          <p className="text-(--text-secondary) mt-8 italic font-semibold">We are verifying your payment</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <button
          onClick={() => navigate("/cart")}
          className="flex items-center gap-2 text-(--text-muted) hover:text-(--text-primary) transition-colors mb-6 text-sm"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Cart
        </button>

        <h1 className="text-3xl font-bold font-serif text-(--text-primary) mb-8">
          Checkout
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Address Form */}
          <div className="flex-1">
            <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-9 w-9 rounded-xl bg-(--accent-subtle) flex items-center justify-center">
                  <MapPin className="h-5 w-5 text-(--accent)" />
                </div>
                <h2 className="text-lg font-semibold text-(--text-primary)">
                  Delivery Address
                </h2>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} id="checkout-form">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    placeholder="John Doe"
                    error={errors.recipentName?.message}
                    {...register("recipentName")}
                  />
                  <Input
                    label="Phone Number"
                    placeholder="9876543210"
                    error={errors.recipentPhone?.message}
                    {...register("recipentPhone")}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label="Street Address"
                      placeholder="123, Example Street, Area"
                      error={errors.street?.message}
                      {...register("street")}
                    />
                  </div>
                  <Input
                    label="City"
                    placeholder="Mumbai"
                    error={errors.city?.message}
                    {...register("city")}
                  />
                  <Input
                    label="State"
                    placeholder="Maharashtra"
                    error={errors.state?.message}
                    {...register("state")}
                  />
                  <Input
                    label="Country"
                    placeholder="India"
                    error={errors.country?.message}
                    {...register("country")}
                  />
                  <Input
                    label="PIN Code"
                    placeholder="400001"
                    error={errors.pinCode?.message}
                    {...register("pinCode")}
                  />
                </div>
              </form>
            </div>

            <div className="mt-4 rounded-2xl border border-(--border) bg-(--bg-card) p-4">
              <div className="flex items-center gap-2 text-sm text-(--text-muted)">
                <Lock className="h-4 w-4 text-(--accent)" />
                Your payment is secured by Razorpay with 256-bit SSL encryption.
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:w-96 shrink-0">
            <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
              <h2 className="text-lg font-semibold text-(--text-primary) mb-4">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item._id} className="flex items-center gap-3">
                    <img
                      src={item.imageUrl || fallbackImg}
                      alt={item.name}
                      onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                      className="h-12 w-12 rounded-xl object-cover bg-(--bg-secondary) shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-(--text-primary) line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs text-(--text-muted)">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-(--text-primary) shrink-0">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-4 border-t border-(--border)">
                <div className="flex justify-between text-sm">
                  <span className="text-(--text-secondary)">Subtotal</span>
                  <span className="text-(--text-primary)">
                    {formatCurrency(total)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-(--text-secondary)">Shipping</span>
                  <span
                    className={
                      shipping === 0
                        ? "text-emerald-500 font-medium"
                        : "text-(--text-primary)"
                    }
                  >
                    {shipping === 0 ? "FREE" : formatCurrency(shipping)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-(--border)">
                  <span className="text-(--text-primary)">Total</span>
                  <span className="text-(--text-primary)">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                form="checkout-form"
                loading={loading}
                size="lg"
                className="w-full mt-6"
              >
                <CreditCard className="h-5 w-5" />
                Pay {formatCurrency(grandTotal)}
              </Button>
            </div>
            <div className="mt-4 rounded-2xl border border-(--border) bg-(--bg-card) p-4">
              <p className="text-sm text-(--text-secondary)">
                <span className="font-bold">
                  Demo Mode: Wallet payments work instantly.
                </span>{" "}
                <br /> Other payment methods may require Razorpay test
                credentials.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}