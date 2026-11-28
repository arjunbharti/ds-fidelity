import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Grid, Section } from "layout";
import { Button, Search } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";
const NEXT_SORT: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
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
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) result = result.filter((p) => p.rating >= 4.75);
    if (priceSort !== "none") {
      result = [...result].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return result;
  }, [products, query, topRated, priceSort]);

  return (
    <Section padding="800" variant="stroke">
      <Flex container direction="column" gap="800" alignSecondary="stretch">
        <FlexItem>
          <Flex alignPrimary="space-between" alignSecondary="center" gap="400">
            <Search
              aria-label="Search products"
              placeholder="Search"
              onSearch={setQuery}
            />
            <Flex gap="200" alignSecondary="center">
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
                variant={priceSort !== "none" ? "primary" : "neutral"}
                onPress={() => setPriceSort((s) => NEXT_SORT[s])}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </Button>
            </Flex>
          </Flex>
        </FlexItem>
        <Grid columns="repeat(3, minmax(0, 1fr))" gap="600">
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => (
                <ProductInfoCardSkeleton key={i} />
              ))
            : visible.map((p) => (
                <ProductInfoCard
                  key={p.id}
                  {...productToProductInfoCardProps(p)}
                />
              ))}
        </Grid>
      </Flex>
    </Section>
  );
}
