import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Grid, Section } from "layout";
import { Search, TagButton } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";

const TOP_RATED_THRESHOLD = 4.75;
const SKELETON_COUNT = 6;

const nextPriceSort: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

export function ProductGrid() {
  const { products, isLoading } = useProducts();
  const { isMobile, isTablet } = useMediaQuery();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      if (topRated && product.rating < TOP_RATED_THRESHOLD) return false;
      if (!term) return true;
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      );
    });
    if (priceSort === "none") return filtered;
    return [...filtered].sort((a, b) =>
      priceSort === "desc" ? b.price - a.price : a.price - b.price,
    );
  }, [products, query, topRated, priceSort]);

  const columns = isMobile ? "1fr" : isTablet ? "repeat(2, 1fr)" : "repeat(3, 1fr)";

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <Flex
          type="third"
          wrap
          gap="400"
          alignPrimary="space-between"
          alignSecondary="center"
        >
          <FlexItem size="minor">
            <Search
              aria-label="Search products"
              placeholder="Search"
              onSearch={setQuery}
            />
          </FlexItem>
          <Flex gap="200" alignSecondary="center">
            <TagButton
              scheme="neutral"
              variant={topRated ? "primary" : "secondary"}
              aria-pressed={topRated}
              onPress={() => setTopRated((value) => !value)}
            >
              Top rated
            </TagButton>
            <TagButton
              scheme="neutral"
              variant={priceSort === "none" ? "secondary" : "primary"}
              aria-label={
                priceSort === "none"
                  ? "Sort by price"
                  : priceSort === "desc"
                    ? "Price, high to low"
                    : "Price, low to high"
              }
              onPress={() => setPriceSort((value) => nextPriceSort[value])}
            >
              Price{" "}
              {priceSort === "asc" ? (
                <IconChevronUp size="16" />
              ) : (
                <IconChevronDown size="16" />
              )}
            </TagButton>
          </Flex>
        </Flex>

        <Grid columns={columns} columnGap="800" rowGap="400">
          {isLoading
            ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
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
