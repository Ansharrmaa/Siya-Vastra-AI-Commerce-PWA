import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  MapPin,
  CreditCard,
  Truck,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  QrCode,
  AtSign,
  Copy,
  Check,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { AppHeader } from '@/components/layout/AppHeader';
import { LiveLocationControl } from '@/components/common/LiveLocationControl';
import { PinServiceabilityWidget } from '@/components/common/PinServiceabilityWidget';
import { CouponBox } from '@/components/common/CouponBox';
import { cartService } from '@/services/cartService';
import { getGuestItems } from '@/services/guestCartService';
import { couponService, CouponEvaluationDTO } from '@/services/couponService';
import { paymentService } from '@/services/paymentService';
import { LiveDeliveryLocation, locationService } from '@/services/locationService';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CartDTO } from '@/types/cart';
import { ApiError } from '@/types/auth';
import {
  OrderDTO,
  PaymentInitiationResponse,
  PaymentProvider,
  PaymentProviderInfo,
  ShippingAddressRequest,
} from '@/types/payment';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: (resp: Record<string, unknown>) => void) => void;
    };
    Cashfree?: (config: { mode: string }) => {
      checkout: (options: { paymentSessionId: string; redirectTarget?: string }) => Promise<{
        error?: { message?: string };
        redirect?: boolean;
        paymentDetails?: { paymentMessage?: string };
      }>;
    };
  }
}

export const CheckoutPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const { refreshCartCount, isMergingGuestCart = false } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const retryOrderNumberParam = searchParams.get('retryOrder');

  const [cart, setCart] = useState<CartDTO | null>(null);
  const [retryOrder, setRetryOrder] = useState<OrderDTO | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponEvaluationDTO | null>(null);
  const [providers, setProviders] = useState<PaymentProviderInfo[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>('RAZORPAY');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const [activeOrderNumber, setActiveOrderNumber] = useState<string | null>(retryOrderNumberParam);
  const [razorpayPreferredMode, setRazorpayPreferredMode] = useState<'ALL' | 'UPI_QR' | 'UPI_ID'>('UPI_QR');
  const [razorpayTestSession, setRazorpayTestSession] = useState<PaymentInitiationResponse | null>(null);
  const [testPaymentMethod, setTestPaymentMethod] = useState<'UPI_QR' | 'UPI_ID' | 'CARD' | 'NETBANKING'>('UPI_QR');
  const [testUpiVpa, setTestUpiVpa] = useState<string>('success@razorpay');
  const [testUpiError, setTestUpiError] = useState<string | null>(null);
  const [copiedMerchantVpa, setCopiedMerchantVpa] = useState(false);
  const [testBank, setTestBank] = useState<string>('HDFC Bank');
  const [paymentError, setPaymentError] = useState<{
    message: string;
    code?: string;
    retryable?: boolean;
    remainingRetries?: number;
  } | null>(null);

  const [liveLocation, setLiveLocation] = useState<LiveDeliveryLocation | null>(() =>
    locationService.getSavedLocation()
  );

  const [address, setAddress] = useState<ShippingAddressRequest>(() => {
    const saved = locationService.getSavedLocation();
    return {
      fullName: user?.fullName || '',
      phone: user?.mobileNumber || '',
      addressLine1: saved?.addressLine1 || '',
      addressLine2: saved?.addressLine2 || '',
      city: saved?.city || '',
      state: saved?.state || '',
      postalCode: saved?.postalCode || '',
      country: saved?.country || 'India',
    };
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleLiveLocationSelected = (loc: LiveDeliveryLocation | null) => {
    setLiveLocation(loc);
    if (loc) {
      setAddress((prev) => ({
        ...prev,
        addressLine1: loc.addressLine1 || prev.addressLine1,
        addressLine2: loc.addressLine2 || prev.addressLine2,
        city: loc.city || prev.city,
        state: loc.state || prev.state,
        postalCode: loc.postalCode || prev.postalCode,
        country: loc.country || prev.country || 'India',
      }));
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isAdmin) {
      setIsLoading(false);
      return;
    }

    if (isMergingGuestCart) {
      return;
    }

    const loadData = async () => {
      try {
        setIsLoading(true);
        if (getGuestItems().length > 0) {
          await refreshCartCount();
        }
        const [providerList, cartData] = await Promise.all([
          paymentService.getProviders(),
          cartService.getCart(),
        ]);
        setProviders(providerList);
        setCart(cartData);

        // Select first configured provider or default to COD if gateways aren't configured yet
        const firstReady = providerList.find((p) => p.configured) || providerList[0];
        if (firstReady) {
          setSelectedProvider(firstReady.provider);
        }

        if (retryOrderNumberParam) {
          const existingOrder = await paymentService.getOrder(retryOrderNumberParam);
          setRetryOrder(existingOrder);
          setActiveOrderNumber(existingOrder.orderNumber);
          setAddress({
            fullName: existingOrder.shippingName,
            phone: existingOrder.shippingPhone,
            addressLine1: existingOrder.addressLine1,
            addressLine2: existingOrder.addressLine2 || '',
            city: existingOrder.city,
            state: existingOrder.state,
            postalCode: existingOrder.postalCode,
            country: existingOrder.country,
          });
        } else if (cartData.items.length > 0) {
          const savedCode = couponService.getSavedCode();
          if (savedCode) {
            try {
              const evalRes = await couponService.validateCoupon(savedCode);
              setAppliedCoupon(evalRes);
            } catch {
              couponService.clearSavedCode();
            }
          }
        }
      } catch (err) {
        const apiErr = err as ApiError;
        setPaymentError({ message: apiErr.message || 'Failed to load checkout details', retryable: true });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [isAuthenticated, isMergingGuestCart, navigate, retryOrderNumberParam]);

  const validateAddress = (): boolean => {
    const errors: Record<string, string> = {};
    if (!address.fullName.trim()) errors.fullName = 'Full name is required';
    if (!/^[0-9+\-\s]{10,15}$/.test(address.phone.trim())) {
      errors.phone = 'Enter a valid 10 to 15 digit phone number';
    }
    if (!address.addressLine1.trim()) errors.addressLine1 = 'Street address is required';
    if (!address.city.trim()) errors.city = 'City is required';
    if (!address.state.trim()) errors.state = 'State is required';
    if (!/^[0-9A-Za-z\-\s]{4,12}$/.test(address.postalCode.trim())) {
      errors.postalCode = 'Enter a valid PIN / postal code';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const generateIdempotencyKey = () =>
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const handlePlaceOrRetryPayment = async (isRetry = false) => {
    setPaymentError(null);
    if (!activeOrderNumber && !validateAddress()) {
      return;
    }

    setIsProcessing(true);
    const idempotencyKey = generateIdempotencyKey();
    const returnUrl = `${window.location.origin}/orders`;

    try {
      let initRes: PaymentInitiationResponse;
      if (isRetry || activeOrderNumber) {
        initRes = await paymentService.retryPayment({
          orderNumber: activeOrderNumber!,
          provider: selectedProvider,
          idempotencyKey,
          returnUrl,
        });
      } else {
        initRes = await paymentService.initiatePayment({
          provider: selectedProvider,
          idempotencyKey,
          shippingAddress: address,
          returnUrl,
          couponCode: appliedCoupon?.code,
        });
        setActiveOrderNumber(initRes.orderNumber);
      }

      if (initRes.instantConfirmed) {
        couponService.clearSavedCode();
        await refreshCartCount();
        navigate(`/order-confirmation/${initRes.orderNumber}`);
        return;
      }

      if (initRes.provider === 'RAZORPAY') {
        await launchRazorpay(initRes);
      } else if (initRes.provider === 'CASHFREE') {
        await launchCashfree(initRes);
      }
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.fieldErrors) {
        const mapped: Record<string, string> = {};
        Object.entries(apiErr.fieldErrors).forEach(([k, v]) => {
          const shortKey = k.replace(/^shippingAddress\./, '');
          mapped[shortKey] = v;
        });
        setFieldErrors(mapped);
      }
      if (apiErr.orderNumber) {
        setActiveOrderNumber(apiErr.orderNumber);
      }
      setPaymentError({
        message: apiErr.message || 'Unable to process payment. Your cart is safe.',
        code: apiErr.errorCode,
        retryable: apiErr.retryable ?? true,
        remainingRetries: apiErr.remainingRetries,
      });
      setIsProcessing(false);
    }
  };

  const launchRazorpay = async (initRes: PaymentInitiationResponse) => {
    // Built-in Razorpay Test API simulator modal (when merchant API keys are not set in .env)
    if (initRes.mode === 'test-simulated') {
      setTestUpiError(null);
      setTestPaymentMethod(
        razorpayPreferredMode === 'UPI_ID'
          ? 'UPI_ID'
          : razorpayPreferredMode === 'UPI_QR'
            ? 'UPI_QR'
            : 'UPI_QR'
      );
      setRazorpayTestSession(initRes);
      return;
    }

    if (!window.Razorpay) {
      await paymentService.recordFailure({
        orderNumber: initRes.orderNumber,
        providerOrderId: initRes.providerOrderId,
        reason: 'Razorpay Checkout SDK failed to load',
      });
      setPaymentError({
        message: 'Razorpay Checkout script could not be loaded. Check your connection or switch to Cashfree / COD.',
        retryable: true,
      });
      setIsProcessing(false);
      return;
    }

    const rzpOptions: Record<string, unknown> = {
      key: initRes.publicKey,
      amount: Math.round(Number(initRes.amount) * 100),
      currency: initRes.currency,
      name: 'Siya Vastra Couture',
      description: `Order ${initRes.orderNumber}`,
      order_id: initRes.providerOrderId,
      prefill: {
        name: address.fullName,
        email: user?.email || '',
        contact: address.phone,
        ...(razorpayPreferredMode === 'UPI_ID' && testUpiVpa.trim()
          ? { method: 'upi', vpa: testUpiVpa.trim() }
          : razorpayPreferredMode === 'UPI_QR'
            ? { method: 'upi' }
            : {}),
      },
      ...(razorpayPreferredMode !== 'ALL'
        ? {
            config: {
              display: {
                blocks: {
                  upi_priority: {
                    name:
                      razorpayPreferredMode === 'UPI_QR'
                        ? 'Scan & Pay via UPI QR'
                        : 'Pay via UPI ID / VPA',
                    instruments: [
                      {
                        method: 'upi',
                        flows: razorpayPreferredMode === 'UPI_QR' ? ['qr', 'intent'] : ['collect', 'intent'],
                      },
                    ],
                  },
                },
                sequence: ['block.upi_priority'],
                preferences: { show_default_blocks: true },
              },
            },
          }
        : {}),
      theme: { color: '#881337' },
      handler: async (resp: Record<string, string>) => {
        try {
          await paymentService.verifyPayment({
            orderNumber: initRes.orderNumber,
            provider: 'RAZORPAY',
            providerOrderId: resp.razorpay_order_id || initRes.providerOrderId,
            providerPaymentId: resp.razorpay_payment_id,
            providerSignature: resp.razorpay_signature,
          });
          couponService.clearSavedCode();
          await refreshCartCount();
          navigate(`/order-confirmation/${initRes.orderNumber}`);
        } catch (err) {
          const apiErr = err as ApiError;
          setPaymentError({
            message: apiErr.message || 'Payment verification failed. Your cart remains intact.',
            code: apiErr.errorCode,
            retryable: apiErr.retryable ?? true,
            remainingRetries: apiErr.remainingRetries,
          });
          setIsProcessing(false);
        }
      },
      modal: {
        ondismiss: async () => {
          await paymentService.recordFailure({
            orderNumber: initRes.orderNumber,
            providerOrderId: initRes.providerOrderId,
            reason: 'Customer dismissed Razorpay payment modal',
          }).catch(() => {});
          setPaymentError({
            message: 'Payment was cancelled before completion. Your items are still safe in your bag — retry or pick another method.',
            code: 'PAYMENT_CANCELLED',
            retryable: true,
          });
          setIsProcessing(false);
        },
      },
    };
    const rzp = new window.Razorpay(rzpOptions);

    rzp.on('payment.failed', async (resp: Record<string, unknown>) => {
      const errObj = (resp.error || {}) as Record<string, string>;
      const reason = errObj.description || 'Razorpay payment failed';
      await paymentService.recordFailure({
        orderNumber: initRes.orderNumber,
        providerOrderId: initRes.providerOrderId,
        reason,
      }).catch(() => {});
      setPaymentError({
        message: `${reason}. You can retry immediately or switch to Cashfree / Cash on Delivery.`,
        code: 'PAYMENT_DECLINED',
        retryable: true,
      });
      setIsProcessing(false);
    });

    rzp.open();
  };

  const handleRazorpayTestSuccess = async () => {
    if (!razorpayTestSession) return;
    setTestUpiError(null);
    if (testPaymentMethod === 'UPI_ID') {
      const cleaned = testUpiVpa.trim();
      if (!cleaned || !/^[a-zA-Z0-9._\-]{2,}@[a-zA-Z]{2,}$/.test(cleaned)) {
        setTestUpiError('Enter a valid UPI ID (example: name@okhdfcbank or success@razorpay).');
        return;
      }
      if (cleaned.toLowerCase().includes('fail')) {
        await handleRazorpayTestFailure(false);
        return;
      }
    }
    const session = razorpayTestSession;
    setRazorpayTestSession(null);
    setIsProcessing(true);
    try {
      const testPayId = `pay_test_${Math.random().toString(36).substring(2, 12)}`;
      await paymentService.verifyPayment({
        orderNumber: session.orderNumber,
        provider: 'RAZORPAY',
        providerOrderId: session.providerOrderId,
        providerPaymentId: testPayId,
        providerSignature: session.paymentSessionId || '',
      });
      couponService.clearSavedCode();
      await refreshCartCount();
      navigate(`/order-confirmation/${session.orderNumber}`);
    } catch (err) {
      const apiErr = err as ApiError;
      setPaymentError({
        message: apiErr.message || 'Razorpay Test verification failed. Your cart remains intact.',
        code: apiErr.errorCode,
        retryable: apiErr.retryable ?? true,
        remainingRetries: apiErr.remainingRetries,
      });
      setIsProcessing(false);
    }
  };

  const handleRazorpayTestFailure = async (cancelled = false) => {
    if (!razorpayTestSession) return;
    const session = razorpayTestSession;
    setRazorpayTestSession(null);
    const reason = cancelled
      ? 'Customer dismissed Razorpay Test Checkout'
      : `Simulated ${testPaymentMethod} bank decline in Razorpay Test Mode`;
    await paymentService
      .recordFailure({
        orderNumber: session.orderNumber,
        providerOrderId: session.providerOrderId,
        reason,
      })
      .catch(() => {});
    setPaymentError({
      message: `${reason}. Your bag is intact — retry or switch payment method.`,
      code: cancelled ? 'PAYMENT_CANCELLED' : 'PAYMENT_DECLINED',
      retryable: true,
    });
    setIsProcessing(false);
  };

  const launchCashfree = async (initRes: PaymentInitiationResponse) => {
    if (!window.Cashfree || !initRes.paymentSessionId) {
      await paymentService.recordFailure({
        orderNumber: initRes.orderNumber,
        providerOrderId: initRes.providerOrderId,
        reason: 'Cashfree JS SDK or payment_session_id unavailable',
      }).catch(() => {});
      setPaymentError({
        message: 'Cashfree checkout could not be initialized. Please retry or select Razorpay / COD.',
        retryable: true,
      });
      setIsProcessing(false);
      return;
    }

    try {
      const cashfree = window.Cashfree({
        mode: initRes.mode === 'sandbox' ? 'sandbox' : 'production',
      });
      const result = await cashfree.checkout({
        paymentSessionId: initRes.paymentSessionId,
        redirectTarget: '_modal',
      });

      if (result.error) {
        const msg = result.error.message || 'Cashfree payment failed or was cancelled';
        await paymentService.recordFailure({
          orderNumber: initRes.orderNumber,
          providerOrderId: initRes.providerOrderId,
          reason: msg,
        }).catch(() => {});
        setPaymentError({
          message: `${msg}. Your bag is intact — you may retry or choose another provider.`,
          code: 'PAYMENT_DECLINED',
          retryable: true,
        });
        setIsProcessing(false);
        return;
      }

      if (result.paymentDetails) {
        await paymentService.verifyPayment({
          orderNumber: initRes.orderNumber,
          provider: 'CASHFREE',
          providerOrderId: initRes.providerOrderId,
        });
        await refreshCartCount();
        navigate('/orders');
      } else {
        setIsProcessing(false);
      }
    } catch (err) {
      const apiErr = err as ApiError;
      setPaymentError({
        message: apiErr.message || 'Cashfree verification failed. Your cart remains intact.',
        code: apiErr.errorCode,
        retryable: apiErr.retryable ?? true,
        remainingRetries: apiErr.remainingRetries,
      });
      setIsProcessing(false);
    }
  };

  const summaryItems = retryOrder ? retryOrder.items : cart?.items || [];
  const subtotal = retryOrder ? retryOrder.subtotal : cart?.summary.subtotal || 0;
  const shippingFee = retryOrder ? retryOrder.shippingFee : cart?.summary.shipping || 0;
  const discountAmount = retryOrder ? retryOrder.discountAmount || 0 : appliedCoupon?.discountAmount || 0;
  const discountCode = retryOrder ? retryOrder.couponCode : appliedCoupon?.code;
  const totalAmount = retryOrder
    ? retryOrder.totalAmount
    : appliedCoupon
    ? appliedCoupon.finalTotal
    : cart?.summary.total || 0;

  if (isAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-[#faf8f6]">
        <AppHeader />
        <main className="flex-1 py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto w-full flex items-center justify-center">
          <div className="w-full rounded-3xl bg-white border border-amber-200 p-8 sm:p-10 text-center shadow-sm space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-800">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Administrator Checkout Restricted
              </h1>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Administrator accounts are not permitted to initiate payments or submit customer orders. Use a customer account for storefront purchases.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/admin/dashboard"
                className="btn-maroon-solid inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold shadow-md"
              >
                <span>Return to Admin Dashboard</span>
              </Link>
              <Link
                to="/customerhome"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-rose-200 text-xs sm:text-sm font-semibold text-rose-900 hover:bg-rose-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Preview Storefront</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6]">
      <AppHeader />

      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-xs font-semibold text-rose-900 hover:text-rose-950 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shopping Bag</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-slate-900">
            Secure <span className="text-[#881337]">Checkout</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            All totals are verified on our servers. Failed payments never clear your bag.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-96 rounded-3xl bg-white border border-rose-100 animate-pulse" />
            <div className="lg:col-span-4 h-80 rounded-3xl bg-white border border-rose-100 animate-pulse" />
          </div>
        ) : summaryItems.length === 0 ? (
          <div className="bg-white rounded-3xl border border-rose-100 p-12 text-center shadow-sm">
            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">Your bag is empty</h2>
            <p className="text-sm text-slate-500 mb-6">Add pieces to your bag before checking out.</p>
            <Link
              to="/customerhome"
              className="btn-maroon-solid px-6 py-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2"
            >
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 columns: Shipping Address & Payment Method */}
            <div className="lg:col-span-8 space-y-6">
              {/* Payment Error + Retry Recovery Banner */}
              {paymentError && (
                <div className="p-5 rounded-3xl bg-red-50 border border-red-200 text-red-900 space-y-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-700 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold">
                          Payment Attempt Incomplete {paymentError.code ? `(${paymentError.code})` : ''}
                        </h3>
                        {paymentError.remainingRetries !== undefined && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                            {paymentError.remainingRetries} retries left
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-red-800 mt-1">{paymentError.message}</p>
                    </div>
                  </div>
                  {paymentError.retryable && activeOrderNumber && (
                    <div className="flex flex-wrap items-center gap-3 pl-8">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => handlePlaceOrRetryPayment(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-800 text-white text-xs font-semibold hover:bg-red-900 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry {selectedProvider} Now</span>
                      </button>
                      <span className="text-[11px] text-red-700">
                        Or pick another provider below and click Pay again.
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* 1. Shipping Address Card */}
              <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-rose-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-lg font-serif font-bold text-slate-900">Delivery Address</h2>
                      <p className="text-[11px] text-slate-500">White-glove insured dispatch destination</p>
                    </div>
                  </div>
                  {activeOrderNumber && (
                    <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      Order {activeOrderNumber} Created
                    </span>
                  )}
                </div>

                {!activeOrderNumber && (
                  <LiveLocationControl
                    compact
                    location={liveLocation}
                    onLocationChange={handleLiveLocationSelected}
                  />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.fullName}
                      onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                      placeholder="e.g. Ananya Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                    {fieldErrors.fullName && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.fullName}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                    {fieldErrors.phone && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.phone}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Address Line 1 *</label>
                    <input
                      type="text"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.addressLine1}
                      onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })}
                      placeholder="House / Flat No., Building Name, Street"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                    {fieldErrors.addressLine1 && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.addressLine1}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.addressLine2 || ''}
                      onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })}
                      placeholder="Landmark, Locality"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                    <input
                      type="text"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      placeholder="City"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                    {fieldErrors.city && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.city}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
                    <input
                      type="text"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      placeholder="State"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                    {fieldErrors.state && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.state}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">PIN / Postal Code *</label>
                    <input
                      type="text"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.postalCode}
                      onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                      placeholder="6-digit PIN"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                    {fieldErrors.postalCode && <p className="text-[11px] text-red-600 mt-1">{fieldErrors.postalCode}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                    <input
                      type="text"
                      disabled={Boolean(activeOrderNumber)}
                      value={address.country}
                      onChange={(e) => setAddress({ ...address, country: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Payment Provider Selection */}
              <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 space-y-4">
                <div className="flex items-center gap-2.5 border-b border-rose-100 pb-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-lg font-serif font-bold text-slate-900">Payment Method</h2>
                    <p className="text-[11px] text-slate-500">Choose your preferred payment gateway</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {providers.map((p) => {
                    const isSelected = selectedProvider === p.provider;
                    const isDisabled = !p.configured;
                    return (
                      <div
                        key={p.provider}
                        className={`rounded-2xl border transition-all ${
                          isDisabled
                            ? 'border-slate-200 bg-slate-50/70 opacity-60'
                            : isSelected
                            ? 'border-[#881337] bg-rose-50/40 ring-1 ring-[#881337]'
                            : 'border-slate-200 hover:border-rose-300 bg-white'
                        }`}
                      >
                        <label
                          className={`flex items-start justify-between gap-4 p-4 ${
                            isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="paymentProvider"
                              value={p.provider}
                              disabled={isDisabled}
                              checked={isSelected}
                              onChange={() => !isDisabled && setSelectedProvider(p.provider)}
                              className="mt-1 accent-[#881337]"
                            />
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-sm text-slate-900">{p.displayName}</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                                  {p.badge}
                                </span>
                                {p.provider === 'RAZORPAY' && p.configured && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    UPI QR & UPI ID Enabled
                                  </span>
                                )}
                                {!p.configured && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                    API Keys Needed in .env
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-1">{p.description}</p>
                            </div>
                          </div>
                          {isSelected && <CheckCircle2 className="w-5 h-5 text-[#881337] flex-shrink-0" />}
                        </label>

                        {/* Razorpay Sub-Method Selector: Scan UPI QR or Enter UPI ID directly */}
                        {p.provider === 'RAZORPAY' && isSelected && !isDisabled && (
                          <div className="px-4 pb-4 pt-2 border-t border-rose-100/80 space-y-3">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#881337]">
                              Choose Razorpay Express Mode
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <button
                                type="button"
                                onClick={() => setRazorpayPreferredMode('UPI_QR')}
                                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  razorpayPreferredMode === 'UPI_QR'
                                    ? 'bg-[#072654] text-white border-[#072654] shadow-xs'
                                    : 'bg-white text-slate-700 border-rose-200 hover:border-[#881337]'
                                }`}
                              >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>UPI QR Code</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setRazorpayPreferredMode('UPI_ID')}
                                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  razorpayPreferredMode === 'UPI_ID'
                                    ? 'bg-[#072654] text-white border-[#072654] shadow-xs'
                                    : 'bg-white text-slate-700 border-rose-200 hover:border-[#881337]'
                                }`}
                              >
                                <AtSign className="w-3.5 h-3.5" />
                                <span>UPI ID (VPA)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setRazorpayPreferredMode('ALL')}
                                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                  razorpayPreferredMode === 'ALL'
                                    ? 'bg-[#072654] text-white border-[#072654] shadow-xs'
                                    : 'bg-white text-slate-700 border-rose-200 hover:border-[#881337]'
                                }`}
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Cards / Banks / All</span>
                              </button>
                            </div>

                            {razorpayPreferredMode === 'UPI_QR' && (
                              <p className="text-[11px] text-slate-600 bg-white/80 border border-rose-100 rounded-xl px-3 py-2 flex items-center gap-2">
                                <QrCode className="w-4 h-4 text-[#072654] flex-shrink-0" />
                                <span>
                                  Click <strong>Pay ₹{Number(totalAmount).toLocaleString('en-IN')}</strong> to display an instant Razorpay UPI QR code for GPay, PhonePe, Paytm &amp; BHIM.
                                </span>
                              </p>
                            )}

                            {razorpayPreferredMode === 'UPI_ID' && (
                              <div className="bg-white border border-rose-100 rounded-xl p-3 space-y-2">
                                <label className="block text-[11px] font-bold text-slate-700">
                                  Prefill Your UPI ID / VPA (optional)
                                </label>
                                <input
                                  type="text"
                                  value={testUpiVpa}
                                  onChange={(e) => setTestUpiVpa(e.target.value)}
                                  placeholder="e.g., ananya@okhdfcbank or success@razorpay"
                                  aria-label="Checkout Razorpay UPI ID"
                                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:border-[#072654]"
                                />
                                <div className="flex flex-wrap gap-1.5 text-[10px]">
                                  {['@okicici', '@ybl', '@okhdfcbank', '@paytm'].map((suffix) => (
                                    <button
                                      key={suffix}
                                      type="button"
                                      onClick={() => {
                                        const handle = (testUpiVpa.split('@')[0] || user?.username || 'patron').replace(/[^a-zA-Z0-9._-]/g, '');
                                        setTestUpiVpa(`${handle}${suffix}`);
                                      }}
                                      className="px-2 py-0.5 rounded-md bg-blue-50 text-[#072654] font-semibold hover:bg-blue-100 cursor-pointer"
                                    >
                                      {suffix}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 4 columns: Order Summary & Pay Action */}
            <div className="lg:col-span-4 sticky top-28">
              <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 space-y-5">
                <h2 className="text-xl font-serif font-bold text-slate-900 pb-3 border-b border-rose-100">
                  Order Summary
                </h2>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {summaryItems.map((item) => {
                    const title = 'productName' in item ? item.productName : item.name;
                    return (
                      <div key={item.productId} className="flex justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{title}</p>
                          <p className="text-slate-400">Qty: {item.quantity}</p>
                        </div>
                        <span className="font-bold text-slate-900 flex-shrink-0">
                          ₹{Number(item.itemTotal).toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-rose-100 space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900">
                      ₹{Number(subtotal).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>White-Glove Shipping</span>
                    <span className="font-semibold text-slate-900">
                      {Number(shippingFee) === 0 ? (
                        <span className="text-emerald-700 font-bold text-xs uppercase">FREE</span>
                      ) : (
                        `₹${Number(shippingFee).toLocaleString('en-IN')}`
                      )}
                    </span>
                  </div>
                  {Number(discountAmount) > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Privé Discount {discountCode ? `(${discountCode})` : ''}</span>
                      <span>-₹{Number(discountAmount).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {!activeOrderNumber && !retryOrder && (
                    <CouponBox
                      appliedCoupon={appliedCoupon}
                      onCouponChange={setAppliedCoupon}
                      disabled={Boolean(activeOrderNumber)}
                    />
                  )}
                  <PinServiceabilityWidget initialPin={address.postalCode} />
                  <div className="pt-3 border-t border-rose-100 flex justify-between items-baseline">
                    <span className="text-base font-bold font-serif text-slate-900">Grand Total</span>
                    <span className="text-2xl font-bold font-serif text-[#881337]">
                      ₹{Number(totalAmount).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handlePlaceOrRetryPayment(Boolean(activeOrderNumber))}
                  className="w-full btn-maroon-solid py-4 rounded-2xl text-sm font-semibold shadow-lg shadow-rose-950/25 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-amber-200" />
                      <span>Processing Secure Payment...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-amber-200" />
                      <span>
                        {selectedProvider === 'COD'
                          ? 'Place Cash on Delivery Order'
                          : activeOrderNumber
                          ? `Retry with ${selectedProvider}`
                          : `Pay ₹${Number(totalAmount).toLocaleString('en-IN')}`}
                      </span>
                    </>
                  )}
                </button>

                <div className="pt-3 border-t border-rose-100/70 space-y-2 text-[11px] text-slate-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>256-bit Encrypted Signature Verification</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-rose-800 flex-shrink-0" />
                    <span>Cart stays safe if online payment fails</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Automatic retry & reconciliation protection</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Built-in Razorpay Test Checkout Modal */}
      {razorpayTestSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-rose-200">
            {/* Razorpay Test Header */}
            <div className="bg-[#072654] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tracking-wide">Razorpay</span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                    Test Mode
                  </span>
                </div>
                <p className="text-xs text-blue-200 mt-0.5">
                  Siya Vastra Couture • {razorpayTestSession.orderNumber}
                </p>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-blue-200 uppercase">Amount</span>
                <span className="text-lg font-extrabold">
                  ₹{Number(razorpayTestSession.amount).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div className="text-xs text-slate-600 bg-blue-50/60 border border-blue-100 rounded-xl p-3 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Test Order ID:</span>
                  <strong className="text-slate-900 font-mono">{razorpayTestSession.providerOrderId}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Paying as:</span>
                  <strong className="text-slate-800">
                    {address.fullName || user?.username || 'Patron'} · {address.phone || '—'}
                  </strong>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700">
                  Select Razorpay Payment Instrument
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'UPI_QR', label: 'UPI QR' },
                      { id: 'UPI_ID', label: 'UPI ID' },
                      { id: 'CARD', label: 'CARD' },
                      { id: 'NETBANKING', label: 'NETBANK' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setTestPaymentMethod(m.id);
                        setTestUpiError(null);
                      }}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        testPaymentMethod === m.id
                          ? 'border-[#072654] bg-blue-50 text-[#072654] ring-1 ring-[#072654]'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {testPaymentMethod === 'UPI_QR' && (
                  <div className="bg-slate-50 border border-blue-100 rounded-2xl p-4 flex flex-col items-center text-center gap-3">
                    <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
                      <QRCodeSVG
                        value={`upi://pay?pa=siyavastra@razorpay&pn=Siya%20Vastra%20Couture&tr=${encodeURIComponent(
                          razorpayTestSession.providerOrderId
                        )}&am=${Number(razorpayTestSession.amount).toFixed(2)}&cu=INR`}
                        size={148}
                        level="M"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-900">
                        Scan with GPay, PhonePe, Paytm or BHIM
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Instant UPI QR • Auto-fills ₹{Number(razorpayTestSession.amount).toLocaleString('en-IN')}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText('siyavastra@razorpay').catch(() => {});
                          setCopiedMerchantVpa(true);
                          setTimeout(() => setCopiedMerchantVpa(false), 2000);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-mono text-[#072654] hover:bg-blue-50 cursor-pointer"
                      >
                        <span>siyavastra@razorpay</span>
                        {copiedMerchantVpa ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {testPaymentMethod === 'UPI_ID' && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Enter Customer UPI ID (VPA)</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setTestUpiVpa('success@razorpay');
                            setTestUpiError(null);
                          }}
                          className="text-emerald-700 font-semibold hover:underline cursor-pointer"
                        >
                          Use success@razorpay
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTestUpiVpa('failure@razorpay');
                            setTestUpiError(null);
                          }}
                          className="text-red-700 font-semibold hover:underline cursor-pointer"
                        >
                          Use failure@razorpay
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={testUpiVpa}
                      onChange={(e) => {
                        setTestUpiVpa(e.target.value);
                        setTestUpiError(null);
                      }}
                      placeholder="yourname@okhdfcbank"
                      aria-label="Modal Razorpay UPI ID"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:border-[#072654]"
                    />
                    {testUpiError && (
                      <p className="text-[11px] text-red-600 font-medium">{testUpiError}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      {['@okicici', '@ybl', '@okhdfcbank', '@oksbi', '@paytm'].map((suffix) => (
                        <button
                          key={suffix}
                          type="button"
                          onClick={() => {
                            const handle = (testUpiVpa.split('@')[0] || user?.username || 'patron').replace(/[^a-zA-Z0-9._-]/g, '');
                            setTestUpiVpa(`${handle}${suffix}`);
                            setTestUpiError(null);
                          }}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-[#072654] font-semibold hover:bg-blue-50 cursor-pointer"
                        >
                          {suffix}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {testPaymentMethod === 'CARD' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-600 space-y-1">
                    <div className="font-semibold text-slate-800">Razorpay Sandbox Test Card</div>
                    <div className="font-mono">Card: 4111 1111 1111 1111 · Exp: 12/29 · CVV: 123</div>
                    <div>3DS OTP: Auto-verified in Razorpay Test Mode</div>
                  </div>
                )}

                {testPaymentMethod === 'NETBANKING' && (
                  <div className="space-y-1.5 pt-1">
                    <label className="block text-[11px] text-slate-500">Choose Sandbox Bank</label>
                    <select
                      value={testBank}
                      onChange={(e) => setTestBank(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#072654]"
                    >
                      <option value="HDFC Bank">HDFC Retail Sandbox</option>
                      <option value="ICICI Bank">ICICI Corporate & Retail Sandbox</option>
                      <option value="State Bank of India">SBI Sandbox</option>
                      <option value="Axis Bank">Axis Bank Sandbox</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleRazorpayTestSuccess}
                  className="w-full py-3.5 rounded-xl bg-[#072654] hover:bg-[#0b3575] text-white text-sm font-bold shadow-md transition-colors cursor-pointer"
                >
                  {testPaymentMethod === 'UPI_QR'
                    ? `Confirm QR Scan & Pay ₹${Number(razorpayTestSession.amount).toLocaleString('en-IN')}`
                    : testPaymentMethod === 'UPI_ID'
                    ? `Verify UPI & Pay ₹${Number(razorpayTestSession.amount).toLocaleString('en-IN')} (${testUpiVpa || 'UPI'})`
                    : testPaymentMethod === 'NETBANKING'
                    ? `Pay ₹${Number(razorpayTestSession.amount).toLocaleString('en-IN')} via ${testBank}`
                    : `Pay ₹${Number(razorpayTestSession.amount).toLocaleString('en-IN')} (Razorpay Test)`}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleRazorpayTestFailure(false)}
                    className="py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold cursor-pointer"
                  >
                    Simulate Decline
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRazorpayTestFailure(true)}
                    className="py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                  >
                    Cancel Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
