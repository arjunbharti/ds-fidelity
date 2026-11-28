import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, Grid, Section } from "layout";
import { Button, Search } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";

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
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)) &&
        (!topRated || p.rating >= 4.75),
    );
    if (priceSort !== "none") {
      list = [...list].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return list;
  }, [products, query, topRated, priceSort]);

  const cyclePrice = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="stroke">
      <Flex direction="column" gap="600" container alignSecondary="stretch">
        <Grid
          columns={isMobile ? "1fr" : "repeat(3, 1fr)"}
          gap="600"
          alignItems="center"
        >
          <Search
            aria-label="Search"
            placeholder="Search"
            onSearch={setQuery}
          />
          <div />
          <Flex gap="200" alignPrimary="end" alignSecondary="center">
            <Button
              size="small"
              variant={topRated ? "primary" : "neutral"}
              onPress={() => setTopRated((v) => !v)}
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
        </Grid>
        <Grid columns={isMobile ? "1fr" : "repeat(3, 1fr)"} gap="600">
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
