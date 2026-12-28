"use client";

import React from "react";
import { motion } from "framer-motion";
import { EASE_LUXURY } from "./MotionPrimitives";

/**
 * #11 Stripe-level animated Escrow Split Visualizer.
 * Clearly shows Builder Net Payout vs 5% Platform Fee vs 18% GST on fee.
 */
export function EscrowSplitVisualizer({ amountInr }: { amountInr: number }) {
  const safeAmt = Math.max(0, amountInr);
  const fee = Math.round(safeAmt * 0.05);
  const gst = Math.round(fee * 0.18);
  const builderNet = Math.max(0, safeAmt - fee);
  const totalPayable = safeAmt + gst;

  const pctNet = totalPayable > 0 ? (builderNet / totalPayable) * 100 : 94;
  const pctFee = totalPayable > 0 ? (fee / totalPayable) * 100 : 5;
  const pctGst = Math.max(0, 100 - pctNet - pctFee);

  return (
    <div className="space-y-2.5">
      <div className="flex h-3 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--ring-track)" }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pctNet}%` }}
          transition={{ duration: 0.65, ease: EASE_LUXURY }}
          className="h-full bg-emerald-500"
          title={`Builder receives ₹${builderNet.toLocaleString("en-IN")}`}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pctFee}%` }}
          transition={{ duration: 0.65, delay: 0.08, ease: EASE_LUXURY }}
          className="h-full"
          style={{ backgroundColor: "var(--accent)" }}
          title={`Platform escrow fee (5%): ₹${fee.toLocaleString("en-IN")}`}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pctGst}%` }}
          transition={{ duration: 0.65, delay: 0.14, ease: EASE_LUXURY }}
          className="h-full bg-violet-500"
          title={`GST on fee (18%): ₹${gst.toLocaleString("en-IN")}`}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
          <span style={{ color: "var(--text-secondary)" }}>
            Net ₹{builderNet.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: "var(--accent)" }} />
          <span style={{ color: "var(--text-secondary)" }}>
            Fee ₹{fee.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-500 shrink-0" />
          <span style={{ color: "var(--text-secondary)" }}>
            GST ₹{gst.toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
}
