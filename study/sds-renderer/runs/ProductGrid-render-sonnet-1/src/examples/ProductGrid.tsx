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
import "./product-grid.css";

type PriceSort = "none" | "desc" | "asc";

export function ProductGrid() {
  const { isMobile } = useMediaQuery();
  const { products, isLoading } = useProducts();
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

  const cyclePrice = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="stroke">
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <FlexItem>
          <Flex alignPrimary="space-between" alignSecondary="center" gap="400">
            <Search
              aria-label="Search products"
              className="product-grid-search"
              placeholder="Search"
              onSearch={setQuery}
            />
            <Flex gap="200" alignSecondary="center">
              <Button
                size="small"
                variant={topRated ? "primary" : "neutral"}
                onPress={() => setTopRated((v) => !v)}
                aria-pressed={topRated}
              >
                Top rated
              </Button>
              <Button
                size="small"
                variant={priceSort === "none" ? "neutral" : "primary"}
                onPress={cyclePrice}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </Button>
            </Flex>
          </Flex>
        </FlexItem>
        <Grid
          columns={isMobile ? "1fr" : "repeat(3, minmax(0, 1fr))"}
          gap="600"
        >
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
