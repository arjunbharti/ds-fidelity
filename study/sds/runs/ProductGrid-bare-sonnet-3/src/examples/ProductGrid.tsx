import { useProducts } from "data";
import { IconChevronDown, IconChevronUp } from "icons";
import { Grid } from "layout";
import { Button, Image, Search, Text, TextStrong } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";

const nextSort: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

const cardStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "var(--sds-size-space-200)",
  padding: "var(--sds-size-space-400)",
  border: "1px solid var(--sds-color-border-default-default)",
  borderRadius: "var(--sds-size-radius-200)",
  background: "var(--sds-color-background-default-default)",
  boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
};

const skeletonStyle: React.CSSProperties = {
  background: "var(--sds-color-background-default-secondary)",
  borderRadius: "var(--sds-size-radius-100)",
};

const clampStyle: React.CSSProperties = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
};

export function ProductGrid() {
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter(
      (p) =>
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)) &&
        (!topRated || p.rating >= 4.75),
    );
    if (priceSort !== "none") {
      result = [...result].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return result;
  }, [products, query, topRated, priceSort]);

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--sds-size-space-600)",
        padding: "40px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "var(--sds-size-space-400)",
        }}
      >
        <div style={{ flex: "0 1 384px", minWidth: 0 }}>
          <Search
            aria-label="Search products"
            placeholder="Search"
            onSearch={setQuery}
          />
        </div>
        <div style={{ display: "flex", gap: "var(--sds-size-space-200)" }}>
          <Button
            size="small"
            variant={topRated ? "primary" : "neutral"}
            aria-pressed={topRated}
            onPress={() => setTopRated((v) => !v)}
          >
            Top rated
          </Button>
          <Button
            size="small"
            variant={priceSort === "none" ? "neutral" : "primary"}
            onPress={() => setPriceSort((s) => nextSort[s])}
          >
            Price
            {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
          </Button>
        </div>
      </div>

      <Grid columns="repeat(3, minmax(0, 1fr))" gap="600">
        {isLoading
          ? Array.from({ length: 9 }, (_, i) => (
              <div key={i} style={cardStyle} aria-busy="true">
                <div style={{ ...skeletonStyle, aspectRatio: "4 / 3" }} />
                <div style={{ ...skeletonStyle, height: 24, width: "70%" }} />
                <div style={{ ...skeletonStyle, height: 16, width: "40%" }} />
                <div style={{ ...skeletonStyle, height: 36 }} />
              </div>
            ))
          : visible.map((p) => (
              <div key={p.id} style={cardStyle}>
                <Image
                  src={p.imageUrl}
                  alt={p.name}
                  size="fill"
                  aspectRatio="4-3"
                />
                <TextStrong>{p.name}</TextStrong>
                <TextStrong>
                  {p.currency}
                  {p.price.toFixed(2)} ({p.rating} rating)
                </TextStrong>
                <Text>
                  <span style={clampStyle}>{p.description}</span>
                </Text>
              </div>
            ))}
      </Grid>
    </section>
  );
}
