import React from "react";
import AppShell from "./src/components/layout/AppShell";
import { PwaManager } from "./src/components/pwa/PwaManager";

export default function App() {
  return (
    <>
      <AppShell />
      <PwaManager appName="Macra Kitchen" />
    </>
  );
}
