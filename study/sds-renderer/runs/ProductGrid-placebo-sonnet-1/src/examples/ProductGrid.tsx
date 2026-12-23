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

export function ProductGrid() {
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
    <Section padding="1600">
      <Flex container direction="column" gap="600" alignSecondary="stretch">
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
                variant={topRated ? "neutral" : "subtle"}
                aria-pressed={topRated}
                onPress={() => setTopRated((v) => !v)}
              >
                Top rated
              </Button>
              <Button
                size="small"
                variant={priceSort === "none" ? "subtle" : "neutral"}
                onPress={cyclePrice}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </Button>
            </Flex>
          </Flex>
        </FlexItem>
        <FlexItem>
          <Grid columns="repeat(3, minmax(0, 1fr))" gap="600">
            {isLoading
              ? Array.from({ length: 9 }, (_, i) => (
                  <ProductInfoCardSkeleton key={i} />
                ))
              : visible.map((p) => (
                  <ProductInfoCard
                    key={p.id}
                    {...productToProductInfoCardProps(p)}
                  />
                ))}
          </Grid>
        </FlexItem>
      </Flex>
    </Section>
  );
}
