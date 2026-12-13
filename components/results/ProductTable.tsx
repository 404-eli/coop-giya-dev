"use client";

// Client component: it holds the search text. Products keep the order they arrive in.

import { useState } from "react";

import { formatNumber, formatPoints, isBlank } from "@/lib/format";
import type { ProductResult } from "@/lib/types";

import EmptyState from "../ui/EmptyState";
import ListCard from "../ui/ListCard";
import SearchBar from "../ui/SearchBar";
import Tag, { type TagKind } from "../ui/Tag";
import AlertBanner from "./AlertBanner";
import Sparkline from "./Sparkline";

type ProductTableProps = {
  products: ProductResult[];
  /** Made up figures shown to explain the report. Labels them, and leaves out
   *  the search box, holder counts, and alerts, which would read as real. */
  example?: boolean;
};

const TH =
  "px-[10px] py-3 text-left font-mono text-[10.5px] font-normal tracking-[0.14em] whitespace-nowrap text-muted uppercase border-b border-rule max-[560px]:whitespace-normal";
// No font size here. Each cell sets its own, so two sizes never compete on one cell.
const TD = "border-b border-rule px-[10px] py-4 align-top group-last/row:border-b-0";
const HIDE_NARROW = "max-[900px]:hidden";

const CONFIDENCE_KIND: Record<ProductResult["confidence"], TagKind> = {
  High: "high",
  Moderate: "moderate",
  Low: "low",
};

export default function ProductTable({ products, example = false }: ProductTableProps) {
  const [query, setQuery] = useState("");

  // Keep each product's place in the list, even when the search hides others.
  const needle = query.trim().toLowerCase();
  const visible = products
    .map((product, i) => ({ product, rank: i + 1 }))
    .filter(({ product }) =>
      needle === "" ? true : `${product.name} ${product.type}`.toLowerCase().includes(needle),
    );
  const flagged = example ? [] : visible.filter(({ product }) => product.flagged);

  return (
    <>
      {example ? null : (
        <SearchBar
          aria-label="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      )}

      <ListCard
        title="What each product does to health, month by month"
        subtitle={
          example
            ? "Example only. These numbers are made up to show the report a cooperative could get once it has enough real records."
            : "Each product's takers, against similar members who didn't take it"
        }
        action={example ? <Tag label="Example numbers" kind="estimated" /> : undefined}
      >
        {products.length === 0 ? (
          <EmptyState message="No product results yet" />
        ) : visible.length === 0 ? (
          <EmptyState message="No products match your search" />
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th scope="col" className={`${TH} w-14 max-[560px]:w-9`}>#</th>
                <th scope="col" className={TH}>Product</th>
                <th scope="col" className={TH}>Effect vs matched</th>
                <th scope="col" className={`${TH} ${HIDE_NARROW}`}>Confidence</th>
                <th scope="col" className={`${TH} ${HIDE_NARROW} w-[40%]`}>Six-month divergence</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ product, rank }) => (
                <tr key={product.id} className="group/row">
                  <td className={`${TD} w-14 pt-[18px] pl-[22px] font-mono text-[13px] text-muted max-[560px]:w-9 max-[560px]:pl-3`}>
                    {String(rank).padStart(2, "0")}
                  </td>
                  <td className={`${TD} text-[14px]`}>
                    <div className="text-[16px] font-semibold text-ink">{product.name}</div>
                    <div className="mt-0.5 mb-1.5 text-[13.5px] leading-[1.7] text-muted">
                      {product.type}
                      {example ? null : (
                        <>
                          <br />
                          {formatNumber(product.holders)} holders
                        </>
                      )}
                    </div>
                  </td>
                  <td className={`${TD} text-[14px]`}>
                    <div className="text-[22px] leading-[normal] font-semibold">
                      {formatPoints(product.effectMatched)} pts
                    </div>
                    <div className="text-[13.5px] leading-[1.6] text-muted">
                      vs similar members
                      <br />
                      who didn&apos;t take it
                      <br />
                      raw: {formatPoints(product.effectRaw)} pts before matching
                    </div>
                  </td>
                  <td className={`${TD} ${HIDE_NARROW} text-[14px]`}>
                    <Tag label={product.confidence} kind={CONFIDENCE_KIND[product.confidence]} />
                  </td>
                  <td className={`${TD} ${HIDE_NARROW} text-[14px]`}>
                    <Sparkline
                      takers={product.trend.takers}
                      matched={product.trend.matched}
                      months={product.trend.months}
                      tone={product.effectMatched < 0 ? "bad" : "good"}
                      label={product.name}
                    />
                    <div className="mt-2.5 text-[14px] text-ink">
                      {isBlank(product.note) ? (
                        <span className="text-muted">Explanation not ready yet</span>
                      ) : (
                        product.note
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {flagged.map(({ product }) =>
          product.flagged ? (
            <AlertBanner key={product.id} productName={product.name} flagged={product.flagged} />
          ) : null,
        )}
      </ListCard>
    </>
  );
}
