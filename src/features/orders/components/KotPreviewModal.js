/**
 * Macra Kitchen — Thermal KOT Preview & Printing Modal
 * Displays monochrome thermal receipt preview directly inside the Orders page:
 *  - 58mm / 80mm / A4 live paper width selector
 *  - Bold last 4 digits on the full order identifier (leading zeros preserved)
 *  - PAID / CASH ON DELIVERY banner & REPRINT — COPY indicator
 *  - Printer selector, Print KOT, Reprint KOT, Browser Print, Download PDF
 *  - Print History with honest job statuses & Retry Failed
 */

import React, { useEffect, useState, useCallback } from "react";
import {
  Modal as RNModal,
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { COLORS } from "../../../theme/colors";
import Icon from "../../../components/ui/Icon";
import Button from "../../../components/ui/Button";
import {
  splitOrderNumber,
  fetchKotPreview,
  fetchPrinters,
  printKot,
  reprintKot,
  retryPrintJob,
  printHtmlInBrowser,
  downloadKotPdf,
  buildLocalKotSnapshotFromOrder,
  buildLocalKotHtml,
} from "../../../services/kot.service";

const PAPER_SIZES = [
  { id: 58, label: "58 mm" },
  { id: 80, label: "80 mm" },
  { id: 210, label: "A4" },
];

const JOB_STATUS_COLOR = {
  CONFIRMED: "#15803D",
  DISPATCHED: "#2563EB",
  PENDING: "#B45309",
  PROCESSING: "#2563EB",
  FAILED: "#DC2626",
  OFFLINE: "#DC2626",
  UNCERTAIN: "#9333EA",
  RETRY_PENDING: "#B45309",
};

function fmtMoney(v) {
  const n = Number(v || 0);
  return `₹${n % 1 === 0 ? n.toFixed(0) : n.toFixed(2)}`;
}

export default function KotPreviewModal({ visible, order, onClose }) {
  const [paperWidthMm, setPaperWidthMm] = useState(80);
  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [serverHtml, setServerHtml] = useState(null);
  const [printers, setPrinters] = useState([]);
  const [selectedPrinterId, setSelectedPrinterId] = useState(null);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState(null); // { type: 'success'|'error'|'info', text }
  const [usingLocalPreview, setUsingLocalPreview] = useState(false);
  const [isReprintPreview, setIsReprintPreview] = useState(false);
  const [kotApiMissing, setKotApiMissing] = useState(false);

  const loadPrinters = useCallback(async () => {
    if (!order) return;
    try {
      const list = await fetchPrinters(order.storeId || "ALL");
      if (Array.isArray(list)) {
        setPrinters(list);
        setSelectedPrinterId((prev) => {
          if (prev) return prev;
          const def = list.find((p) => p.isDefault) || list[0];
          return def ? def.id : null;
        });
      }
    } catch {
      // Backend KOT routes may not be deployed yet — leave printer list empty silently
    }
  }, [order?.storeId]);

  const loadPreview = useCallback(async () => {
    if (!order) return;
    if (kotApiMissing) {
      setSnapshot(buildLocalKotSnapshotFromOrder(order, { reprint: isReprintPreview }));
      setServerHtml(null);
      setUsingLocalPreview(true);
      return;
    }
    setLoading(true);
    setNotice(null);
    setUsingLocalPreview(false);
    try {
      const previewRes = await fetchKotPreview(order.id, {
        paperWidthMm,
        reprint: isReprintPreview,
      });
      if (previewRes?.kot?.snapshot) {
        setSnapshot(previewRes.kot.snapshot);
        setServerHtml(previewRes.html || null);
        setHistory(previewRes.printHistory || []);
      } else {
        setSnapshot(buildLocalKotSnapshotFromOrder(order, { reprint: isReprintPreview }));
        setServerHtml(null);
        setUsingLocalPreview(true);
      }
    } catch (err) {
      if (err?.status === 404 || String(err?.message || "").includes("404")) {
        setKotApiMissing(true);
      }
      setSnapshot(buildLocalKotSnapshotFromOrder(order, { reprint: isReprintPreview }));
      setServerHtml(null);
      setUsingLocalPreview(true);
    } finally {
      setLoading(false);
    }
  }, [order, paperWidthMm, isReprintPreview, kotApiMissing]);

  useEffect(() => {
    if (visible && order) {
      setKotApiMissing(false);
      loadPrinters();
    } else if (!visible) {
      setIsReprintPreview(false);
      setKotApiMissing(false);
      setNotice(null);
    }
  }, [visible, order?.id]);

  useEffect(() => {
    if (visible && order) {
      loadPreview();
    }
  }, [visible, order?.id, paperWidthMm, isReprintPreview]);

  if (!visible || !order) return null;

  const activeSnap =
    snapshot || buildLocalKotSnapshotFromOrder(order, { reprint: isReprintPreview });
  const orderParts = splitOrderNumber(activeSnap?.orderNumber);
  const previewMaxWidth = paperWidthMm <= 60 ? 250 : paperWidthMm >= 180 ? 520 : 340;

  const handleBrowserPrint = () => {
    const html =
      serverHtml || buildLocalKotHtml(activeSnap, { paperWidthMm, reprint: isReprintPreview });
    const res = printHtmlInBrowser(html);
    if (!res.ok) setNotice({ type: "error", text: res.message });
    else setNotice({ type: "info", text: "Sent to browser print dialog." });
  };

  const handleDownloadPdf = async () => {
    if (kotApiMissing || usingLocalPreview) {
      const html =
        serverHtml || buildLocalKotHtml(activeSnap, { paperWidthMm, reprint: isReprintPreview });
      const res = printHtmlInBrowser(html);
      setNotice({
        type: res.ok ? "info" : "error",
        text: res.ok
          ? "Server PDF endpoint not yet deployed — use 'Save as PDF' in the print dialog."
          : res.message,
      });
      return;
    }
    try {
      await downloadKotPdf(order.id, { paperWidthMm, reprint: isReprintPreview });
      setNotice({ type: "success", text: "KOT PDF downloaded." });
    } catch (err) {
      const html =
        serverHtml || buildLocalKotHtml(activeSnap, { paperWidthMm, reprint: isReprintPreview });
      const res = printHtmlInBrowser(html);
      setNotice({
        type: res.ok ? "info" : "error",
        text: res.ok
          ? "Server PDF unavailable — opened print dialog so you can 'Save as PDF'."
          : err?.message || "PDF download unavailable until backend deployment & DB migration.",
      });
    }
  };

  const handlePrint = async (isReprint = false) => {
    if (printing) return;
    setPrinting(true);
    setNotice(null);
    if (isReprint) setIsReprintPreview(true);
    if (kotApiMissing || usingLocalPreview) {
      const html = buildLocalKotHtml(activeSnap, { paperWidthMm, reprint: isReprint });
      const res = printHtmlInBrowser(html);
      setNotice({
        type: res.ok ? "info" : "error",
        text: res.ok ? "Local mode: sent KOT directly to browser print dialog." : res.message,
      });
      setPrinting(false);
      return;
    }
    try {
      const res = isReprint
        ? await reprintKot(order.id, { printerId: selectedPrinterId })
        : await printKot(order.id, { printerId: selectedPrinterId });
      const job = res?.job;
      if (res?.html) printHtmlInBrowser(res.html);
      setNotice({
        type: job?.status === "CONFIRMED" || job?.status === "DISPATCHED" ? "success" : "info",
        text: res?.duplicate
          ? "Duplicate print request prevented — job already exists."
          : `Print job ${job?.status || "PENDING"}${job?.printerName ? ` (${job.printerName})` : ""}`,
      });
      await loadPreview();
    } catch (err) {
      setNotice({
        type: "error",
        text: err?.message || "Could not dispatch print job. Use Browser Print as fallback.",
      });
    } finally {
      setPrinting(false);
    }
  };

  const handleRetryJob = async (jobId) => {
    try {
      const res = await retryPrintJob(jobId);
      setNotice({ type: "info", text: `Retry dispatched: ${res?.job?.status || "PENDING"}` });
      await loadPreview();
    } catch (err) {
      setNotice({ type: "error", text: err?.message || "Cannot retry this job." });
    }
  };

  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.overlay}>
        <Pressable style={s.backdrop} onPress={onClose} />
        <View style={s.sheet}>
          {/* Header */}
          <View style={s.header}>
            <View>
              <Text style={s.headerTitle}>Kitchen Order Ticket (KOT)</Text>
              <Text style={s.headerSub}>
                Order {orderParts.prefix}
                <Text style={s.headerSubBold}>{orderParts.boldSuffix}</Text>
              </Text>
            </View>
            <Pressable onPress={onClose} style={s.closeBtn} accessibilityLabel="Close KOT preview">
              <Icon name="x" size={16} color={COLORS.textSecondary} />
            </Pressable>
          </View>

          <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
            {/* Paper size switcher */}
            <View style={s.controlsRow}>
              <View style={s.paperPills}>
                {PAPER_SIZES.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => setPaperWidthMm(p.id)}
                    style={[s.paperPill, paperWidthMm === p.id && s.paperPillActive]}
                  >
                    <Text style={[s.paperPillText, paperWidthMm === p.id && s.paperPillTextActive]}>
                      {p.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Pressable
                onPress={() => setIsReprintPreview((v) => !v)}
                style={[s.paperPill, isReprintPreview && s.reprintToggleActive]}
              >
                <Text style={[s.paperPillText, isReprintPreview && { color: "#991B1B" }]}>
                  {isReprintPreview ? "REPRINT — COPY ON" : "Preview Reprint"}
                </Text>
              </Pressable>
            </View>

            {/* Printer selector when multiple exist */}
            {printers.length > 0 && (
              <View style={s.printerRow}>
                <Text style={s.controlLabel}>Printer:</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 6 }}
                >
                  {printers.map((p) => (
                    <Pressable
                      key={p.id}
                      onPress={() => setSelectedPrinterId(p.id)}
                      style={[s.paperPill, selectedPrinterId === p.id && s.paperPillActive]}
                    >
                      <Text
                        style={[
                          s.paperPillText,
                          selectedPrinterId === p.id && s.paperPillTextActive,
                        ]}
                      >
                        {p.name} ({p.paperWidthMm}mm)
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {usingLocalPreview && (
              <View style={s.infoBox}>
                <Text style={s.infoText}>
                  Showing live order preview. Apply the KOT Prisma migration on the database owner
                  role to persist tickets, print history, and printer configs.
                </Text>
              </View>
            )}

            {notice && (
              <View
                style={[
                  s.noticeBox,
                  notice.type === "error" && { backgroundColor: "#FEE2E2", borderColor: "#FCA5A5" },
                  notice.type === "success" && {
                    backgroundColor: "#DCFCE7",
                    borderColor: "#86EFAC",
                  },
                ]}
              >
                <Text
                  style={[
                    s.noticeText,
                    notice.type === "error" && { color: "#991B1B" },
                    notice.type === "success" && { color: "#166534" },
                  ]}
                >
                  {notice.text}
                </Text>
              </View>
            )}

            {/* Monochrome Thermal Receipt Preview */}
            {loading ? (
              <View style={{ padding: 32, alignItems: "center" }}>
                <ActivityIndicator color={COLORS.primary} />
              </View>
            ) : (
              <View style={[s.ticketPaper, { maxWidth: previewMaxWidth }]}>
                <View style={s.paymentBanner}>
                  <Text style={s.paymentBannerText}>{activeSnap.paymentBanner}</Text>
                </View>

                <Text style={s.brandText}>{activeSnap.brand || "Macra Food"}</Text>
                <Text style={s.centerText}>{activeSnap.kitchenName}</Text>
                <Text style={[s.centerText, s.boldText, { marginTop: 2 }]}>
                  KITCHEN ORDER TICKET
                </Text>

                {(isReprintPreview || activeSnap.isReprint) && (
                  <View style={s.reprintBanner}>
                    <Text style={s.reprintText}>REPRINT — COPY</Text>
                  </View>
                )}

                <View style={s.solidHr} />

                <Text style={s.mono}>
                  Order No: {orderParts.prefix}
                  <Text style={s.orderBoldSuffix}>{orderParts.boldSuffix}</Text>
                </Text>
                <Text style={s.mono}>KOT No: {activeSnap.kotNumber}</Text>
                <Text style={s.mono}>Customer: {activeSnap.customerName}</Text>
                <Text style={s.mono}>
                  Date: {activeSnap.orderDate} {activeSnap.orderTime}
                </Text>
                <Text style={s.mono}>Type: {activeSnap.orderType || "Delivery"}</Text>
                <Text style={s.mono}>
                  Payment: {activeSnap.paymentMethod} ({activeSnap.paymentStatus})
                </Text>
                <Text style={s.mono}>Accepted: {activeSnap.acceptedBy || "System"}</Text>

                <View style={s.dashedHr} />

                <View style={s.itemHeaderRow}>
                  <Text style={[s.mono, s.boldText, { flex: 1 }]}>ITEM</Text>
                  <Text style={[s.mono, s.boldText, { width: 34, textAlign: "center" }]}>QTY</Text>
                  <Text style={[s.mono, s.boldText, { width: 72, textAlign: "right" }]}>AMT</Text>
                </View>
                <View style={s.dashedHr} />

                {(activeSnap.items || []).map((item, idx) => (
                  <View key={`${item.id || idx}`} style={{ marginBottom: 6 }}>
                    <View style={s.itemRow}>
                      <Text style={[s.mono, s.boldText, { flex: 1 }]}>{item.name}</Text>
                      <Text style={[s.mono, s.boldText, { width: 34, textAlign: "center" }]}>
                        {item.quantity}
                      </Text>
                      <Text style={[s.mono, { width: 72, textAlign: "right" }]}>
                        {fmtMoney(item.lineTotal)}
                      </Text>
                    </View>
                    {(item.customizations || []).map((c, ci) => (
                      <Text key={ci} style={s.subText}>
                        + {c.name || c}
                      </Text>
                    ))}
                    {item.specialInstructions ? (
                      <Text style={s.noteBox}>NOTE: {item.specialInstructions}</Text>
                    ) : null}
                    {item.allergyNotes ? (
                      <Text style={s.noteBox}>ALLERGY: {item.allergyNotes}</Text>
                    ) : null}
                  </View>
                ))}

                {activeSnap.specialInstructions ? (
                  <Text style={[s.noteBox, { marginTop: 4 }]}>
                    ORDER NOTE: {activeSnap.specialInstructions}
                  </Text>
                ) : null}

                <View style={s.dashedHr} />
                <View style={s.sumRow}>
                  <Text style={s.mono}>Total Qty</Text>
                  <Text style={[s.mono, s.boldText]}>{activeSnap.totalQuantity}</Text>
                </View>
                <View style={s.sumRow}>
                  <Text style={s.mono}>Subtotal</Text>
                  <Text style={s.mono}>{fmtMoney(activeSnap.subtotal)}</Text>
                </View>
                {activeSnap.discount > 0 && (
                  <View style={s.sumRow}>
                    <Text style={s.mono}>Discount</Text>
                    <Text style={s.mono}>-{fmtMoney(activeSnap.discount)}</Text>
                  </View>
                )}
                <View style={s.sumRow}>
                  <Text style={s.mono}>Taxes (GST)</Text>
                  <Text style={s.mono}>{fmtMoney(activeSnap.taxes)}</Text>
                </View>
                <View style={s.sumRow}>
                  <Text style={s.mono}>Packaging</Text>
                  <Text style={s.mono}>{fmtMoney(activeSnap.packagingFee)}</Text>
                </View>
                <View style={s.sumRow}>
                  <Text style={s.mono}>Delivery</Text>
                  <Text style={s.mono}>
                    {Number(activeSnap.deliveryFee || 0) === 0
                      ? "FREE"
                      : fmtMoney(activeSnap.deliveryFee)}
                  </Text>
                </View>

                <View style={s.solidHr} />
                <View style={s.sumRow}>
                  <Text style={[s.mono, s.grandText]}>GRAND TOTAL</Text>
                  <Text style={[s.mono, s.grandText]}>{fmtMoney(activeSnap.grandTotal)}</Text>
                </View>
                <View style={s.solidHr} />
                <Text style={s.disclaimer}>{activeSnap.disclaimer}</Text>
              </View>
            )}

            {/* Print History */}
            {history.length > 0 && (
              <View style={s.historyBox}>
                <Text style={s.historyTitle}>Print History ({history.length})</Text>
                {history.map((job) => (
                  <View key={job.id} style={s.historyRow}>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          s.historyStatus,
                          { color: JOB_STATUS_COLOR[job.status] || "#334155" },
                        ]}
                      >
                        {job.status} {job.isReprint ? "(REPRINT)" : ""}
                      </Text>
                      <Text style={s.historyMeta}>
                        {job.printerName || job.adapterUsed || "Browser"} · {job.copies} cop
                        {job.copies === 1 ? "y" : "ies"}
                        {job.errorMessage ? ` · ${job.errorMessage}` : ""}
                      </Text>
                    </View>
                    {["FAILED", "OFFLINE", "RETRY_PENDING"].includes(job.status) && (
                      <Button
                        title="Retry"
                        size="sm"
                        variant="outline"
                        onPress={() => handleRetryJob(job.id)}
                      />
                    )}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Footer actions */}
          <View style={s.footer}>
            <Button
              title={printing ? "Printing..." : "Print KOT"}
              variant="primary"
              size="sm"
              loading={printing}
              onPress={() => handlePrint(false)}
            />
            <Button
              title="Reprint"
              variant="outline"
              size="sm"
              disabled={printing}
              onPress={() => handlePrint(true)}
            />
            <Button
              title="Browser Print"
              variant="secondary"
              size="sm"
              onPress={handleBrowserPrint}
            />
            <Button title="PDF" variant="secondary" size="sm" onPress={handleDownloadPdf} />
          </View>
        </View>
      </View>
    </RNModal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", alignItems: "center", padding: 16 },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(15,23,42,0.55)",
  },
  sheet: {
    width: "100%",
    maxWidth: 640,
    maxHeight: "92%",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  headerSubBold: { fontWeight: "800", color: "#000" },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1 },
  bodyContent: { padding: 16, alignItems: "center" },
  controlsRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  paperPills: { flexDirection: "row", gap: 6 },
  printerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  controlLabel: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary },
  paperPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#FFF",
  },
  paperPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  reprintToggleActive: { backgroundColor: "#FEE2E2", borderColor: "#DC2626" },
  paperPillText: { fontSize: 12, fontWeight: "600", color: COLORS.textPrimary },
  paperPillTextActive: { color: "#FFFFFF" },
  infoBox: {
    width: "100%",
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  infoText: { fontSize: 11, color: "#1E40AF" },
  noticeBox: {
    width: "100%",
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  noticeText: { fontSize: 12, fontWeight: "600", color: "#0F172A" },
  ticketPaper: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#111827",
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  paymentBanner: {
    borderWidth: 2,
    borderColor: "#000",
    paddingVertical: 4,
    paddingHorizontal: 6,
    marginBottom: 6,
    alignItems: "center",
  },
  paymentBannerText: {
    fontFamily: "monospace",
    fontSize: 12,
    fontWeight: "800",
    color: "#000",
    letterSpacing: 0.6,
  },
  brandText: {
    fontFamily: "monospace",
    fontSize: 16,
    fontWeight: "800",
    color: "#000",
    textAlign: "center",
  },
  centerText: { fontFamily: "monospace", fontSize: 11, color: "#000", textAlign: "center" },
  boldText: { fontWeight: "800" },
  reprintBanner: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#000",
    paddingVertical: 3,
    marginTop: 6,
    alignItems: "center",
  },
  reprintText: { fontFamily: "monospace", fontSize: 11, fontWeight: "800", color: "#000" },
  solidHr: { borderTopWidth: 2, borderTopColor: "#000", marginVertical: 7 },
  dashedHr: { borderTopWidth: 1, borderStyle: "dashed", borderTopColor: "#000", marginVertical: 6 },
  mono: { fontFamily: "monospace", fontSize: 11, color: "#000", lineHeight: 16 },
  orderBoldSuffix: { fontFamily: "monospace", fontSize: 16, fontWeight: "900", color: "#000" },
  itemHeaderRow: { flexDirection: "row", alignItems: "center" },
  itemRow: { flexDirection: "row", alignItems: "flex-start" },
  subText: { fontFamily: "monospace", fontSize: 10, color: "#000", paddingLeft: 8 },
  noteBox: {
    fontFamily: "monospace",
    fontSize: 10,
    color: "#000",
    fontWeight: "700",
    borderWidth: 1,
    borderColor: "#000",
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginTop: 2,
  },
  sumRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 1 },
  grandText: { fontSize: 13, fontWeight: "800" },
  disclaimer: { fontFamily: "monospace", fontSize: 9, color: "#333", textAlign: "center" },
  historyBox: {
    width: "100%",
    marginTop: 14,
    backgroundColor: "#FFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  historyTitle: { fontSize: 13, fontWeight: "700", color: COLORS.textPrimary, marginBottom: 8 },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  historyStatus: { fontSize: 12, fontWeight: "700" },
  historyMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  footer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
});
