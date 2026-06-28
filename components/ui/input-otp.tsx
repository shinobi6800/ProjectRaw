"use client";

import { useMemo } from "react";
import { Input } from "@/components/ui/input";

interface OTPInputProps {
  value: string;
  onChange: (val: string) => void;
  length?: number;
}

export function OTPInput({ value, onChange, length = 6 }: OTPInputProps) {
  const digits = useMemo(() => {
    const arr = new Array(length).fill("");
    const v = (value || "").slice(0, length);
    return arr.map((_, i) => v[i] ?? "");
  }, [value, length]);

  return (
    <div className="flex gap-2 justify-center">
      {digits.map((d, idx) => (
        <Input
          key={idx}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={d}
          onChange={(e) => {
            const next = (value || "").split("");
            const only = e.target.value.replace(/\D/g, "").slice(0, 1);
            next[idx] = only;
            onChange(next.join("").slice(0, length));
          }}
          className="w-12 h-12 text-center text-xl"
        />)
      )}
    </div>
  );
}


