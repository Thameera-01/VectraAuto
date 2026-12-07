"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";

export type SearchSuggestionItem = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  partNumber: string;
  shortDescription: string;
  priceFormatted: string;
  imagePath: string;
  imageAlt: string;
};

type HiddenFilterParams = {
  categorySlug?: string;
  make?: string;
  model?: string;
  year?: string;
  engine?: string;
  variant?: string;
  compatibleOnly?: boolean;
};

function highlightMatch(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const tokens = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (tokens.length === 0) return text;

  const regex = new RegExp(`(${tokens.join("|")})`, "ig");
  const parts = text.split(regex);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="search-highlight-mark">
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

function buildSearchUrl(queryValue: string, filters: HiddenFilterParams): string {
  const params = new URLSearchParams();
  if (filters.categorySlug) params.set("category", filters.categorySlug);
  const trimmed = queryValue.trim();
  if (trimmed) params.set("q", trimmed);
  if (filters.make) params.set("make", filters.make);
  if (filters.model) params.set("model", filters.model);
  if (filters.year) params.set("year", filters.year);
  if (filters.engine) params.set("engine", filters.engine);
  if (filters.variant) params.set("variant", filters.variant);
  if (filters.compatibleOnly) params.set("compatible", "1");
  const qs = params.toString();
  return qs ? `/products?${qs}` : "/products";
}

function buildProductHref(slug: string, filters: HiddenFilterParams): string {
  const params = new URLSearchParams();
  if (filters.make) params.set("make", filters.make);
  if (filters.model) params.set("model", filters.model);
  if (filters.year) params.set("year", filters.year);
  if (filters.engine) params.set("engine", filters.engine);
  if (filters.variant) params.set("variant", filters.variant);
  const qs = params.toString();
  return qs ? `/products/${slug}?${qs}` : `/products/${slug}`;
}

export function CatalogSearchAutocomplete({
  items,
  initialQuery,
  filters,
  variant = "sidebar",
  inputId,
  placeholder = "Search parts or SKU...",
}: {
  items: SearchSuggestionItem[];
  initialQuery: string;
  filters: HiddenFilterParams;
  variant?: "sidebar" | "toolbar";
  inputId: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [value, setValue] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setValue(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const activeOption = listRef.current.children.item(activeIndex) as HTMLElement | null;
    activeOption?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const normalizedQuery = value.trim().toLowerCase().replace(/\s+/g, " ");

  const matches = useMemo(() => {
    if (!normalizedQuery) return [];
    const tokens = normalizedQuery.split(" ");
    return items
      .filter((item) => {
        const haystack = [
          item.name,
          item.shortDescription,
          item.partNumber,
          item.sku,
        ]
          .join(" ")
          .toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      })
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return a.name.localeCompare(b.name);
      });
  }, [items, normalizedQuery]);

  const showDropdown = isOpen && normalizedQuery.length > 0;
  const hasOverflow = matches.length > 5;

  function resetToAllProducts() {
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    setValue("");
    setActiveIndex(-1);
    setIsOpen(false);
    if (initialQuery.trim()) {
      router.replace(buildSearchUrl("", filters), { scroll: false });
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    setIsOpen(false);
    setActiveIndex(-1);
    router.push(buildSearchUrl(value, filters), { scroll: false });
  }

  function handleInputChange(nextValue: string) {
    setValue(nextValue);
    setActiveIndex(-1);

    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }

    const nextTrimmed = nextValue.trim();
    if (nextTrimmed.length > 0) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
      // If a search filter is currently applied, clearing the input restores all products
      if (initialQuery.trim()) {
        clearTimerRef.current = setTimeout(() => {
          router.replace(buildSearchUrl("", filters), { scroll: false });
        }, 180);
      }
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      if (showDropdown) {
        setIsOpen(false);
        setActiveIndex(-1);
      } else if (value.length > 0 || initialQuery.trim()) {
        resetToAllProducts();
      }
      return;
    }

    if (!showDropdown || matches.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % matches.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? matches.length - 1 : prev - 1));
    } else if (event.key === "Enter" && activeIndex >= 0 && matches[activeIndex]) {
      event.preventDefault();
      setIsOpen(false);
      router.push(buildProductHref(matches[activeIndex].slug, filters));
    }
  }

  function handleClearClick() {
    resetToAllProducts();
    inputRef.current?.focus();
  }

  const isSidebar = variant === "sidebar";

  return (
    <div
      ref={wrapperRef}
      className={isSidebar ? "sidebar-search-wrap" : "toolbar-search-wrap"}
    >
      <form
        className={isSidebar ? "sidebar-search-form" : "search-form"}
        action="/products"
        method="get"
        role="search"
        onSubmit={handleSubmit}
      >
        <label className="sr-only" htmlFor={inputId}>
          Search parts
        </label>

        {isSidebar ? (
          <div className="sidebar-search-leading" aria-hidden="true">
            <Search size={15} />
          </div>
        ) : null}

        <input
          ref={inputRef}
          id={inputId}
          className={isSidebar ? "sidebar-search-input" : "input"}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          name="q"
          autoComplete="off"
          value={value}
          onChange={(event) => handleInputChange(event.target.value)}
          onFocus={() => {
            if (normalizedQuery.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          aria-controls={`${inputId}-listbox`}
        />

        {value.length > 0 ? (
          <button
            type="button"
            className={isSidebar ? "sidebar-search-clear" : "toolbar-search-clear"}
            onClick={handleClearClick}
            aria-label="Cancel search and show all products"
            title="Clear search"
          >
            <X size={14} />
          </button>
        ) : null}

        {isSidebar ? (
          <button
            className="sidebar-search-btn"
            type="submit"
            aria-label="Search parts"
          >
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        ) : (
          <button className="button button-primary" type="submit">
            <Search size={16} aria-hidden="true" />
            Search
          </button>
        )}
      </form>

      {showDropdown ? (
        <div
          id={`${inputId}-listbox`}
          role="listbox"
          aria-label="Matching spare parts"
          className={`search-autocomplete-dropdown ${isSidebar ? "is-sidebar" : "is-toolbar"}`}
        >
          <div className="search-autocomplete-header">
            <span>
              {matches.length === 0
                ? "No matches"
                : hasOverflow
                  ? `Showing 5 of ${matches.length} · Scroll for more`
                  : `${matches.length} matching part${matches.length === 1 ? "" : "s"}`}
            </span>
          </div>

          {matches.length === 0 ? (
            <div className="search-autocomplete-empty">
              No parts match &ldquo;{value.trim()}&rdquo;. Try a different name or SKU.
            </div>
          ) : (
            <div ref={listRef} className="search-autocomplete-list">
              {matches.map((item, index) => (
                <Link
                  key={item.id}
                  role="option"
                  aria-selected={index === activeIndex}
                  href={buildProductHref(item.slug, filters)}
                  className={`search-autocomplete-item ${index === activeIndex ? "is-active" : ""}`}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="search-autocomplete-thumb">
                    <Image
                      src={item.imagePath}
                      alt={item.imageAlt}
                      width={40}
                      height={40}
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div className="search-autocomplete-info">
                    <div className="search-autocomplete-name">
                      {highlightMatch(item.name, value)}
                    </div>
                    <div className="search-autocomplete-meta">
                      <span>{item.sku}</span>
                      <span>·</span>
                      <strong>{item.priceFormatted}</strong>
                    </div>
                  </div>
                  <ArrowRight size={14} className="search-autocomplete-arrow" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}

          {hasOverflow ? (
            <Link
              href={buildSearchUrl(value, filters)}
              className="search-autocomplete-footer"
              onClick={() => setIsOpen(false)}
            >
              <span>View all {matches.length} results</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
