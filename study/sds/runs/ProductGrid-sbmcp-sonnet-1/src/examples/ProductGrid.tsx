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

const TOP_RATED_MIN = 4.75;

export function ProductGrid() {
  const { isMobile } = useMediaQuery();
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const sectionPadding = isMobile ? "600" : "1600";

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) {
      result = result.filter((p) => p.rating >= TOP_RATED_MIN);
    }
    if (priceSort !== "none") {
      result = [...result].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return result;
  }, [products, query, topRated, priceSort]);

  const cyclePriceSort = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap="600" alignSecondary="stretch">
        <FlexItem>
          <Flex
            alignPrimary="space-between"
            alignSecondary="center"
            gap="200"
            wrap
          >
            <Search
              aria-label="Search products"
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
                variant={priceSort !== "none" ? "primary" : "neutral"}
                onPress={cyclePriceSort}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </Button>
            </Flex>
          </Flex>
        </FlexItem>
        <Grid
          columns={isMobile ? "1fr" : "repeat(3, 1fr)"}
          gap="400"
          alignItems="stretch"
        >
          {isLoading
            ? Array.from({ length: 9 }, (_, i) => (
                <ProductInfoCardSkeleton key={i} />
              ))
            : visibleProducts.map((product) => (
                <ProductInfoCard
                  key={product.id}
                  {...productToProductInfoCardProps(product)}
                />
              ))}
        </Grid>
      </Flex>
    </Section>
  );
}
