import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Grid, Section } from "layout";
import { Button, Search } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";

const nextSort: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

export function ProductGrid() {
  const { products, isLoading } = useProducts();
  const { isMobile } = useMediaQuery();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) list = list.filter((p) => p.rating >= 4.75);
    if (priceSort === "desc") list = [...list].sort((a, b) => b.price - a.price);
    if (priceSort === "asc") list = [...list].sort((a, b) => a.price - b.price);
    return list;
  }, [products, query, topRated, priceSort]);

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex direction="column" gap="600" alignSecondary="stretch">
        <Flex alignSecondary="center" gap="400">
          <FlexItem size="fill">
            <Search
              aria-label="Search products"
              placeholder="Search"
              onSearch={setQuery}
            />
          </FlexItem>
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
              variant={priceSort === "none" ? "neutral" : "primary"}
              onPress={() => setPriceSort((s) => nextSort[s])}
            >
              Price
              {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
            </Button>
          </Flex>
        </Flex>
        <Grid
          columns={isMobile ? "1fr" : "repeat(3, minmax(0, 1fr))"}
          gap="600"
        >
          {isLoading
            ? Array.from({ length: 12 }, (_, i) => (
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
