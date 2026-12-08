"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateInvestment } from "@/lib/supabase";
import { formatCurrency, parseAmount, parseQuantity } from "@/lib/utils";
import type { Investment } from "@/types";

interface Props {
  lot: Investment;
  onSaved: () => void;
  onCancel: () => void;
}

export function EditLotForm({ lot, onSaved, onCancel }: Props) {
  const [quantity, setQuantity] = useState(lot.quantity.toString());
  const [price,    setPrice]    = useState(lot.buy_price.toString());
  const [date,     setDate]     = useState(lot.buy_date);
  const [rate,     setRate]     = useState(lot.buy_rate?.toString() ?? "");
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const qty      = parseQuantity(quantity);
  const buyPrice = parseAmount(price);
  const newCost  = (qty ?? 0) * buyPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (qty == null || qty <= 0 || buyPrice <= 0) {
      setError("La cantidad y el precio tienen que ser mayores a 0");
      return;
    }
    setSaving(true);
    try {
      await updateInvestment(lot.id, {
        quantity:  qty,
        buy_price: buyPrice,
        buy_date:  date,
        buy_rate:  parseAmount(rate) || null,
      });
      onSaved();
    } catch {
      setError("Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-xs mb-1.5 block">Cantidad</Label>
          <Input type="text" value={quantity} onChange={e => setQuantity(e.target.value)} required />
        </div>
        <div>
          <Label className="text-xs mb-1.5 block">Precio de compra (USD)</Label>
          <Input type="text" inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} required />
        </div>
      </div>

      <div>
        <Label className="text-xs mb-1.5 block">Fecha de compra</Label>
        <Input type="date" value={date} onChange={e => setDate(e.target.value)} required />
      </div>

      <div>
        <Label className="text-xs mb-1.5 block">Cotización MEP de la compra</Label>
        <Input
          type="text" inputMode="decimal" placeholder="Sin cargar"
          value={rate} onChange={e => setRate(e.target.value)}
        />
      </div>

      <div className="rounded-lg bg-muted/50 px-3 py-2.5 text-xs space-y-1">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Costo anterior</span>
          <span>{formatCurrency(lot.quantity * lot.buy_price, "USD", true)}</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Costo nuevo</span>
          <span>{formatCurrency(newCost, "USD", true)}</span>
        </div>
        <p className="text-[10px] text-muted-foreground">
          En un split el costo no cambia: multiplicá la cantidad y dividí el precio por el mismo número.
        </p>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={saving}>
          {saving ? "Guardando..." : "Guardar cambios"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
