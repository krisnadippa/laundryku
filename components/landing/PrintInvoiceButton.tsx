"use client";

import { Printer } from "@/components/icons";
import { Button } from "@/components/ui";

export function PrintInvoiceButton() {
  return (
    <Button type="button" onClick={() => window.print()} className="print:hidden">
      <Printer />
      Simpan / Cetak PDF
    </Button>
  );
}
