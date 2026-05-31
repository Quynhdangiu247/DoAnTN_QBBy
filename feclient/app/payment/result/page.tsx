"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense, useRef } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);
  const [verifying, setVerifying] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [tableSlug, setTableSlug] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const verifiedRef = useRef(false);

  const resultCode = searchParams.get("resultCode");
  const momoOrderId = searchParams.get("orderId") || "";
  const message = searchParams.get("message") || "";
  const transId = searchParams.get("transId") || "";

  useEffect(() => {
    if (verifiedRef.current) return;
    verifiedRef.current = true;

    async function verify() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/payment/momo/verify`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: momoOrderId,
              resultCode,
              transId,
            }),
          }
        );

        if (res.ok) {
          const data = await res.json();
          setIsSuccess(data.success);
          setTableSlug(data.tableSlug || "");
        } else {
          setIsSuccess(resultCode === "0");
          setErrorMessage(message || "Đã có lỗi xảy ra");
        }
      } catch {
        setIsSuccess(resultCode === "0");
        setErrorMessage(message || "Đã có lỗi xảy ra");
      } finally {
        setVerifying(false);
      }
    }

    verify();
  }, [momoOrderId, resultCode, transId, message]);

  const returnUrl = tableSlug ? `/menu/${tableSlug}` : "/";

  useEffect(() => {
    if (verifying) return;
    if (countdown <= 0) {
      router.push(returnUrl);
      return;
    }
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, router, returnUrl, verifying]);

  if (verifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-lg">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-slate-400" />
          <p className="mt-4 text-sm text-slate-500">Đang xác nhận thanh toán...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-lg">
        {isSuccess ? (
          <>
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Thanh toán thành công!
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Cảm ơn bạn đã sử dụng dịch vụ
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-rose-100">
              <XCircle className="h-10 w-10 text-rose-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Thanh toán thất bại
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {errorMessage || message || "Đã có lỗi xảy ra, vui lòng thử lại"}
            </p>
          </>
        )}

        <div className="mt-6 text-sm text-slate-400">
          Tự động quay lại sau{" "}
          <span className="font-bold text-slate-600">{countdown}s</span>
        </div>

        <button
          onClick={() => router.push(returnUrl)}
          className="mt-4 w-full rounded-xl bg-sky-500 px-4 py-3 text-sm font-bold text-white shadow-md shadow-sky-500/30 active:scale-[0.98] transition-transform"
        >
          Quay lại đặt hàng
        </button>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}
