(function () {
    "use strict";

    // ===== تنظیمات =====
    var TARGET_URL     = "https://shammay.ayvps.ir";
    var EXEMPT_DOMAIN  = "ayvps.ir";  // این دامنه و همه‌ی زیردامنه‌هایش استثنا می‌شوند
    var COUNTDOWN_MS   = 5000;        // مدت پر شدن نوار لودینگ (میلی‌ثانیه)

    // ===== بررسی دامنه‌های استثنا (ayvps.ir و همه‌ی زیردامنه‌هایش) =====
    var isExemptHost = false;
    try {
        var exemptHost  = EXEMPT_DOMAIN.toLowerCase().replace(/^\.+|\.+$/g, "");
        var currentHost = window.location.hostname.toLowerCase();
        isExemptHost = (currentHost === exemptHost) ||
                       currentHost.endsWith("." + exemptHost);
    } catch (e) {
        console.warn("[Redirect-Widget] خطا در بررسی دامنه:", e);
    }

    if (isExemptHost) {
        console.log("[Redirect-Widget] روی دامنه‌ی استثنا (" + EXEMPT_DOMAIN + ") یا زیردامنه‌ی آن هستیم؛ ویجت غیرفعال شد.");
        window.__redirectWidgetLoaded = true;
        return; // خروج کامل از IIFE
    }

    // جلوگیری از اجرای دوباره
    if (window.__redirectWidgetLoaded) return;
    window.__redirectWidgetLoaded = true;

    // ===== تزریق استایل =====
    var style = document.createElement("style");
    style.textContent = `
        #rw-overlay {
            position: fixed;
            inset: 0;
            z-index: 2147483647;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            background: rgba(10, 15, 30, 0.45);
            backdrop-filter: blur(14px) saturate(140%);
            -webkit-backdrop-filter: blur(14px) saturate(140%);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Tahoma, Arial, sans-serif;
            animation: rw-fade-in 0.35s ease;
        }

        @keyframes rw-fade-in {
            from { opacity: 0; }
            to   { opacity: 1; }
        }

        @keyframes rw-pop-in {
            from { opacity: 0; transform: translateY(20px) scale(0.96); }
            to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes rw-spin {
            to { transform: rotate(360deg); }
        }

        @keyframes rw-shimmer {
            0%   { background-position: -200% 0; }
            100% { background-position: 200% 0; }
        }

        #rw-modal {
            width: 100%;
            max-width: 420px;
            background: rgba(255, 255, 255, 0.14);
            border: 1px solid rgba(255, 255, 255, 0.28);
            border-radius: 22px;
            padding: 28px 24px 22px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45),
                        inset 0 1px 0 rgba(255, 255, 255, 0.25);
            text-align: center;
            color: #ffffff;
            direction: rtl;
            animation: rw-pop-in 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        #rw-icon {
            width: 78px;
            height: 78px;
            margin: 0 auto 16px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #22c55e, #16a34a);
            box-shadow: 0 8px 24px rgba(34, 197, 94, 0.45);
            position: relative;
        }

        #rw-icon svg {
            width: 40px;
            height: 40px;
            color: #fff;
        }

        #rw-icon::after {
            content: "";
            position: absolute;
            inset: -6px;
            border-radius: 50%;
            border: 3px solid rgba(255, 255, 255, 0.25);
            border-top-color: #22c55e;
            animation: rw-spin 1.1s linear infinite;
        }

        #rw-title {
            font-size: 21px;
            font-weight: 800;
            margin: 0 0 6px;
            letter-spacing: 0.2px;
        }

        #rw-subtitle {
            font-size: 14px;
            font-weight: 500;
            margin: 0 0 20px;
            color: rgba(255, 255, 255, 0.85);
        }

        #rw-bar-wrap {
            width: 100%;
            height: 10px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.18);
            overflow: hidden;
            box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.35);
            margin-bottom: 8px;
        }

        #rw-bar {
            height: 100%;
            width: 0%;
            border-radius: 999px;
            background: linear-gradient(90deg, #22c55e, #4ade80, #22c55e);
            background-size: 200% 100%;
            animation: rw-shimmer 1.4s linear infinite;
            transition: width 0.12s linear;
        }

        #rw-percent {
            font-size: 12px;
            color: rgba(255, 255, 255, 0.8);
            margin-bottom: 18px;
        }

        #rw-buttons {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }

        .rw-btn {
            flex: 1 1 140px;
            padding: 12px 14px;
            border: none;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            font-family: inherit;
            transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
        }

        .rw-btn:active {
            transform: scale(0.97);
        }

        #rw-continue {
            background: linear-gradient(135deg, #22c55e, #16a34a);
            color: #fff;
            box-shadow: 0 6px 18px rgba(34, 197, 94, 0.4);
        }

        #rw-continue:hover {
            filter: brightness(1.08);
            box-shadow: 0 8px 22px rgba(34, 197, 94, 0.55);
        }

        #rw-stay {
            background: linear-gradient(135deg, #ef4444, #dc2626);
            color: #fff;
            box-shadow: 0 6px 18px rgba(239, 68, 68, 0.4);
        }

        #rw-stay:hover {
            filter: brightness(1.08);
            box-shadow: 0 8px 22px rgba(239, 68, 68, 0.55);
        }

        @media (max-width: 480px) {
            #rw-modal {
                padding: 22px 18px 18px;
                border-radius: 18px;
            }
            #rw-title { font-size: 18px; }
            #rw-subtitle { font-size: 13px; }
            #rw-icon { width: 66px; height: 66px; }
            #rw-icon svg { width: 34px; height: 34px; }
            .rw-btn { flex: 1 1 100%; }
        }
    `;
    document.head.appendChild(style);

    // ===== ساخت پاپ‌آپ =====
    var overlay = document.createElement("div");
    overlay.id = "rw-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "rw-title");

    overlay.innerHTML = `
        <div id="rw-modal">
            <div id="rw-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
                     stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 2v12"></path>
                    <path d="m8 10 4 4 4-4"></path>
                    <path d="M4 18h16"></path>
                </svg>
            </div>
            <h2 id="rw-title">در حال هدایت</h2>
            <p id="rw-subtitle">در حال هدایت به نسخه بدون فیلتر</p>
            <div id="rw-bar-wrap">
                <div id="rw-bar"></div>
            </div>
            <div id="rw-percent">0%</div>
            <div id="rw-buttons">
                <button id="rw-continue" class="rw-btn" type="button">ادامه</button>
                <button id="rw-stay" class="rw-btn" type="button">ماندن در همین نسخه</button>
            </div>
        </div>
    `;

    // پس از لود کامل DOM تزریق شود
    function inject() {
        if (document.body) {
            document.body.appendChild(overlay);
        } else {
            document.addEventListener("DOMContentLoaded", function () {
                document.body.appendChild(overlay);
            });
        }
    }
    inject();

    // ===== منطق شمارش و هدایت =====
    var bar      = overlay.querySelector("#rw-bar");
    var percent  = overlay.querySelector("#rw-percent");
    var btnGo    = overlay.querySelector("#rw-continue");
    var btnStay  = overlay.querySelector("#rw-stay");

    var startTime = null;
    var rafId     = null;
    var cancelled = false;

    function goToTarget() {
        if (cancelled) return;
        window.location.href = TARGET_URL;
    }

    function stopAll() {
        cancelled = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (overlay && overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
    }

    function tick(now) {
        if (cancelled) return;
        if (startTime === null) startTime = now;
        var elapsed = now - startTime;
        var progress = Math.min(elapsed / COUNTDOWN_MS, 1);
        var pct = Math.round(progress * 100);

        bar.style.width = pct + "%";
        percent.textContent = pct + "%";

        if (progress >= 1) {
            goToTarget();
            return;
        }
        rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    // ===== رویدادها =====
    btnGo.addEventListener("click", function () {
        goToTarget();
    });

    btnStay.addEventListener("click", function () {
        stopAll();
    });

    // بستن با کلید Escape = ماندن در همین نسخه
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !cancelled) {
            stopAll();
        }
    });
})();
