/**
 * Macra Kitchen — Printer Settings & Local Print Agent Management Page
 */

import React, { useEffect, useState, useCallback } from "react";
import { View, Text, ScrollView, Pressable, TextInput, Switch, StyleSheet } from "react-native";
import { COLORS } from "../../theme/colors";
import { LAYOUT } from "../../theme/layout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import {
  fetchPrinters,
  createPrinter,
  updatePrinter,
  deletePrinter,
  testPrinter,
  fetchPrintAgents,
  registerPrintAgent,
  printHtmlInBrowser,
} from "../../services/kot.service";

const CONNECTION_TYPES = [
  "ETHERNET_LAN",
  "WIFI",
  "USB",
  "SERIAL_COM",
  "BLUETOOTH_CLASSIC",
  "BLUETOOTH_BLE",
  "SYSTEM_SPOOLER",
  "BROWSER",
  "PDF",
  "SIMULATED",
];

const PROTOCOLS = ["ESC_POS", "STAR", "RAW_TCP", "SYSTEM", "BROWSER_PRINT", "PDF_EXPORT"];
const PAPER_WIDTHS = [58, 80, 210];

const INITIAL_FORM = {
  name: "",
  manufacturer: "Epson",
  model: "TM-T82III",
  connectionType: "ETHERNET_LAN",
  protocol: "ESC_POS",
  host: "",
  port: "9100",
  paperWidthMm: 80,
  isDefault: true,
  autoPrintEnabled: false,
  autoPrintTrigger: "ON_ACCEPT",
  copies: "1",
};

export default function PrinterSettingsScreen() {
  const [printers, setPrinters] = useState([]);
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [showForm, setShowForm] = useState(false);
  const [agentName, setAgentName] = useState("");
  const [issuedToken, setIssuedToken] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [pRes, aRes] = await Promise.allSettled([fetchPrinters(), fetchPrintAgents()]);
      if (pRes.status === "fulfilled" && Array.isArray(pRes.value)) setPrinters(pRes.value);
      if (aRes.status === "fulfilled" && Array.isArray(aRes.value)) setAgents(aRes.value);
    } catch {}
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleSavePrinter = async () => {
    if (!form.name.trim()) {
      setStatusMsg({ type: "error", text: "Printer name is required." });
      return;
    }
    setBusy(true);
    setStatusMsg(null);
    try {
      await createPrinter({
        name: form.name.trim(),
        manufacturer: form.manufacturer.trim() || null,
        model: form.model.trim() || null,
        connectionType: form.connectionType,
        protocol: form.protocol,
        connectionConfig: form.host.trim()
          ? { host: form.host.trim(), port: Number(form.port) || 9100 }
          : {},
        paperWidthMm: Number(form.paperWidthMm) || 80,
        isDefault: form.isDefault,
        autoPrintEnabled: form.autoPrintEnabled,
        autoPrintTrigger: form.autoPrintTrigger,
        copies: Math.max(1, Math.min(10, Number(form.copies) || 1)),
      });
      setForm(INITIAL_FORM);
      setShowForm(false);
      setStatusMsg({ type: "success", text: "Printer saved successfully." });
      await refresh();
    } catch (err) {
      setStatusMsg({ type: "error", text: err?.message || "Could not save printer." });
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async (printer) => {
    setStatusMsg(null);
    try {
      const res = await testPrinter(printer.id);
      if (res?.html) printHtmlInBrowser(res.html);
      setStatusMsg({
        type: "success",
        text: `Test ticket: ${res?.status || "DISPATCHED"} (${res?.adapterUsed || "adapter"})`,
      });
      await refresh();
    } catch (err) {
      setStatusMsg({ type: "error", text: err?.message || "Test ticket failed." });
    }
  };

  const handleToggleAuto = async (printer) => {
    try {
      await updatePrinter(printer.id, { autoPrintEnabled: !printer.autoPrintEnabled });
      await refresh();
    } catch (err) {
      setStatusMsg({ type: "error", text: err?.message || "Failed to update printer." });
    }
  };

  const handleRemove = async (printer) => {
    try {
      await deletePrinter(printer.id);
      setStatusMsg({ type: "success", text: `Removed ${printer.name}.` });
      await refresh();
    } catch (err) {
      setStatusMsg({ type: "error", text: err?.message || "Failed to remove printer." });
    }
  };

  const handleRegisterAgent = async () => {
    if (!agentName.trim()) {
      setStatusMsg({ type: "error", text: "Enter a device name for the Print Agent." });
      return;
    }
    try {
      const res = await registerPrintAgent({ deviceName: agentName.trim() });
      setIssuedToken(res?.agentToken || null);
      setAgentName("");
      setStatusMsg({
        type: "success",
        text: "Print Agent registered. Copy the token now (shown once).",
      });
      await refresh();
    } catch (err) {
      setStatusMsg({ type: "error", text: err?.message || "Failed to register Print Agent." });
    }
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <View style={s.headerRow}>
        <View style={s.itemText}>
          <Text style={s.title}>Printer Settings</Text>
          <Text style={s.subtitle}>
            Configure thermal KOT printers, paper sizes, auto-printing, and Macra Local Print
            Agents.
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button title="Refresh" variant="secondary" size="sm" onPress={refresh} />
          <Button
            title={showForm ? "Cancel" : "+ Add Printer"}
            variant="primary"
            size="sm"
            onPress={() => setShowForm((v) => !v)}
          />
        </View>
      </View>

      {statusMsg && (
        <View
          style={[
            s.banner,
            statusMsg.type === "error" && { backgroundColor: "#FEE2E2", borderColor: "#FCA5A5" },
            statusMsg.type === "success" && { backgroundColor: "#DCFCE7", borderColor: "#86EFAC" },
          ]}
        >
          <Text style={s.bannerText}>{statusMsg.text}</Text>
        </View>
      )}

      {showForm && (
        <Card style={s.card}>
          <Text style={s.sectionTitle}>Add Thermal / System Printer</Text>
          <View style={s.row2}>
            <TextInput
              style={s.input}
              placeholder="Printer name (e.g. Pass Thermal 1)"
              value={form.name}
              onChangeText={(v) => setForm({ ...form, name: v })}
            />
            <TextInput
              style={s.input}
              placeholder="Manufacturer (Epson, TVS, Xprinter)"
              value={form.manufacturer}
              onChangeText={(v) => setForm({ ...form, manufacturer: v })}
            />
          </View>
          <View style={s.row2}>
            <TextInput
              style={s.input}
              placeholder="Model"
              value={form.model}
              onChangeText={(v) => setForm({ ...form, model: v })}
            />
            <TextInput
              style={s.input}
              placeholder="IP address (LAN/Wi-Fi)"
              value={form.host}
              onChangeText={(v) => setForm({ ...form, host: v })}
            />
            <TextInput
              style={[s.input, { maxWidth: 110 }]}
              placeholder="Port"
              value={form.port}
              onChangeText={(v) => setForm({ ...form, port: v })}
            />
          </View>

          <Text style={s.label}>Connection Type</Text>
          <View style={s.pillWrap}>
            {CONNECTION_TYPES.map((ct) => (
              <Pressable
                key={ct}
                onPress={() => setForm({ ...form, connectionType: ct })}
                style={[s.pill, form.connectionType === ct && s.pillActive]}
              >
                <Text style={[s.pillText, form.connectionType === ct && s.pillTextActive]}>
                  {ct}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.label}>Protocol</Text>
          <View style={s.pillWrap}>
            {PROTOCOLS.map((pr) => (
              <Pressable
                key={pr}
                onPress={() => setForm({ ...form, protocol: pr })}
                style={[s.pill, form.protocol === pr && s.pillActive]}
              >
                <Text style={[s.pillText, form.protocol === pr && s.pillTextActive]}>{pr}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.label}>Paper Size</Text>
          <View style={s.pillWrap}>
            {PAPER_WIDTHS.map((w) => (
              <Pressable
                key={w}
                onPress={() => setForm({ ...form, paperWidthMm: w })}
                style={[s.pill, form.paperWidthMm === w && s.pillActive]}
              >
                <Text style={[s.pillText, form.paperWidthMm === w && s.pillTextActive]}>
                  {w >= 180 ? "A4" : `${w} mm`}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={s.switchRow}>
            <Text style={s.label}>Set as default printer</Text>
            <Switch
              value={form.isDefault}
              onValueChange={(v) => setForm({ ...form, isDefault: v })}
            />
          </View>
          <View style={s.switchRow}>
            <Text style={s.label}>Auto-print KOT on accept</Text>
            <Switch
              value={form.autoPrintEnabled}
              onValueChange={(v) => setForm({ ...form, autoPrintEnabled: v })}
            />
          </View>

          <Button
            title={busy ? "Saving..." : "Save Printer"}
            variant="primary"
            size="sm"
            onPress={handleSavePrinter}
            style={{ marginTop: 12, alignSelf: "flex-start" }}
          />
        </Card>
      )}

      {/* Configured Printers List */}
      <Card style={s.card}>
        <Text style={s.sectionTitle}>Configured Printers ({printers.length})</Text>
        {printers.length === 0 ? (
          <Text style={s.muted}>
            No printers configured yet. You can still preview, browser-print, and download KOT PDFs
            from the Orders page.
          </Text>
        ) : (
          printers.map((p) => (
            <View key={p.id} style={s.itemRow}>
              <View style={s.itemText}>
                <Text style={s.itemName}>
                  {p.name} {p.isDefault ? "• DEFAULT" : ""}
                </Text>
                <Text style={s.muted}>
                  {p.manufacturer || "Generic"} {p.model || ""} · {p.connectionType} · {p.protocol}{" "}
                  · {p.paperWidthMm >= 180 ? "A4" : `${p.paperWidthMm}mm`} · Status: {p.lastStatus}
                </Text>
              </View>
              <View style={s.actionsRow}>
                <Switch value={p.autoPrintEnabled} onValueChange={() => handleToggleAuto(p)} />
                <Button title="Test" variant="outline" size="sm" onPress={() => handleTest(p)} />
                <Button
                  title="Remove"
                  variant="secondary"
                  size="sm"
                  onPress={() => handleRemove(p)}
                />
              </View>
            </View>
          ))
        )}
      </Card>

      {/* Print Agents */}
      <Card style={s.card}>
        <Text style={s.sectionTitle}>Macra Local Print Agents ({agents.length})</Text>
        <View style={s.row2}>
          <TextInput
            style={s.input}
            placeholder="Device name (e.g. Ameerpet Pod PC)"
            value={agentName}
            onChangeText={setAgentName}
          />
          <Button
            title="Register Agent"
            variant="primary"
            size="sm"
            onPress={handleRegisterAgent}
          />
        </View>
        {issuedToken && (
          <View style={s.tokenBox}>
            <Text style={s.tokenTitle}>Agent Token (copy now — shown once):</Text>
            <Text selectable style={s.tokenValue}>
              {issuedToken}
            </Text>
          </View>
        )}
        {agents.map((a) => (
          <View key={a.id} style={s.itemRow}>
            <View style={s.itemText}>
              <Text style={s.itemName}>{a.deviceName}</Text>
              <Text style={s.muted}>
                Status: {a.connectionStatus} · Version: {a.agentVersion || "1.0.0"} · Last
                heartbeat:{" "}
                {a.lastHeartbeatAt ? new Date(a.lastHeartbeatAt).toLocaleString("en-IN") : "Never"}
              </Text>
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.background || "#F8FAFC" },
  content: { padding: 20, gap: 16 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  title: { fontSize: 22, fontWeight: "700", color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  banner: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F1F5F9",
  },
  bannerText: { fontSize: 13, fontWeight: "600", color: "#0F172A" },
  card: { padding: 16, gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: COLORS.textPrimary },
  label: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary, marginTop: 4 },
  muted: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  row2: { flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  input: {
    ...LAYOUT.fieldItem,
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: "#FFF",
    color: COLORS.textPrimary,
  },
  pillWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: "#FFF",
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 11, fontWeight: "600", color: COLORS.textPrimary },
  pillTextActive: { color: "#FFF" },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    maxWidth: 340,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  itemText: { ...LAYOUT.shrinkText },
  itemName: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  actionsRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
  tokenBox: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  tokenTitle: { fontSize: 12, fontWeight: "700", color: "#92400E" },
  tokenValue: { fontFamily: "monospace", fontSize: 12, color: "#000", marginTop: 4 },
});
