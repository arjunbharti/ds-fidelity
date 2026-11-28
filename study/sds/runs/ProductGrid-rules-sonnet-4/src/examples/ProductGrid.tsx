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

const TOP_RATED = 4.75;
const SKELETON_COUNT = 9;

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
    if (topRated) list = list.filter((p) => p.rating >= TOP_RATED);
    if (priceSort === "desc") list = [...list].sort((a, b) => b.price - a.price);
    if (priceSort === "asc") list = [...list].sort((a, b) => a.price - b.price);
    return list;
  }, [products, query, topRated, priceSort]);

  const cyclePrice = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding="600">
      <Flex direction="column" gap="600" alignSecondary="stretch">
        <Flex alignPrimary="space-between" alignSecondary="center" gap="400">
          <FlexItem>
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
              onPress={cyclePrice}
            >
              Price
              {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
            </Button>
          </Flex>
        </Flex>
        <Grid columns="repeat(3, minmax(0, 1fr))" gap="600">
          {isLoading
            ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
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
