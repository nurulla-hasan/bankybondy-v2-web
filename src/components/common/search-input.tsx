"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Input } from "@/components/ui/input";
import { useNextFilter } from "@/hooks/useNextFilter";
import { cn } from "@/lib/utils";

const SEARCH_KEY = "searchTerm";
const DEBOUNCE_MS = 350;

export function SearchInput({ className }: { className?: string } = {}) {
  const t = useTranslations("Common");
  const { getFilter, updateFilter } = useNextFilter<typeof SEARCH_KEY>();
  const urlValue = getFilter(SEARCH_KEY);
  const [localValue, setLocalValue] = useState(urlValue);
  const isComposingRef = useRef(false);
  const isFocusedRef = useRef(false);

  // Sync external changes (e.g. back button, clear) ONLY when input is not focused
  useEffect(() => {
    if (!isFocusedRef.current) {
      setLocalValue(urlValue);
    }
  }, [urlValue]);

  // Debounced commit to URL
  useEffect(() => {
    if (localValue === urlValue) return;

    const timer = setTimeout(() => {
      if (isComposingRef.current) return;
      updateFilter(SEARCH_KEY, localValue || null, { resetPage: true });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [localValue, urlValue, updateFilter]);

  const handleClear = () => {
    setLocalValue("");
    updateFilter(SEARCH_KEY, null, { resetPage: true });
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    if (localValue !== urlValue) {
      updateFilter(SEARCH_KEY, localValue || null, { resetPage: true });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.currentTarget.blur();
    }
  };

  return (
    <div className={cn("relative w-full sm:max-w-64", className)}>
      <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />

      <Input
        type="text"
        value={localValue}
        onChange={(event) => setLocalValue(event.target.value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onCompositionStart={() => {
          isComposingRef.current = true;
        }}
        onCompositionEnd={(event) => {
          isComposingRef.current = false;
          setLocalValue(event.currentTarget.value);
        }}
        placeholder={t("searchPlaceholder")}
        aria-label={t("searchLabel")}
        className="pr-8 pl-9"
      />

      {localValue ? (
        <button
          type="button"
          onClick={handleClear}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
          aria-label={t("searchClear")}
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
