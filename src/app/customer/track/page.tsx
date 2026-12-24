'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function CustomerTrackPage() {
  const [orderId, setOrderId] = useState('');
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Customer</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Track Order</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground">Enter an order ID to check status.</p>
      </div>
      <div className="max-w-xl rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
        <label className="text-sm font-bold text-foreground">Order ID</label>
        <div className="mt-2 flex gap-3">
          <Input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Enter order ID" className="h-11 rounded-xl border-2" />
          <Button className="h-11 rounded-xl px-6 font-bold" onClick={() => { /* hook up when tracking endpoint exists */ }}>Track</Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Tracking details will appear here when connected to the tracking endpoint.</p>
      </div>
    </div>
  );
}
