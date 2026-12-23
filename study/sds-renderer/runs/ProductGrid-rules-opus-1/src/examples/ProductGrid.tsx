import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Section } from "layout";
import { Button, Search } from "primitives";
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
  const { isMobile } = useMediaQuery();
  const { products, isLoading } = useProducts();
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

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        direction="column"
        alignSecondary="stretch"
        gap={isMobile ? "600" : "1200"}
      >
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
                onPress={() => setTopRated((value) => !value)}
              >
                Top rated
              </Button>
              <Button
                size="small"
                variant={priceSort === "none" ? "neutral" : "primary"}
                aria-label={
                  priceSort === "desc"
                    ? "Price, sorted high to low"
                    : priceSort === "asc"
                      ? "Price, sorted low to high"
                      : "Price, not sorted"
                }
                onPress={() => setPriceSort((value) => nextPriceSort[value])}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </Button>
            </Flex>
          </Flex>
        </FlexItem>
        <FlexItem>
          <Flex
            wrap
            type={isMobile ? "auto" : "third"}
            direction={isMobile ? "column" : "row"}
            alignSecondary="stretch"
            gap="600"
          >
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
          </Flex>
        </FlexItem>
      </Flex>
    </Section>
  );
}
