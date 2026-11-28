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
  const { isMobile, isTabletDown } = useMediaQuery();
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const sectionPadding = isMobile ? "600" : "1600";
  const columns = isMobile
    ? "1fr"
    : isTabletDown
      ? "repeat(2, minmax(0, 1fr))"
      : "repeat(3, minmax(0, 1fr))";

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter((product) => {
      if (topRated && product.rating < TOP_RATED_THRESHOLD) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
    if (priceSort !== "none") {
      result = [...result].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return result;
  }, [products, query, topRated, priceSort]);

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <FlexItem>
          <Flex
            alignPrimary="space-between"
            alignSecondary="center"
            gap="400"
            wrap
          >
            <FlexItem size="minor">
              <Search
                placeholder="Search"
                aria-label="Search products"
                onSearch={setQuery}
              />
            </FlexItem>
            <Flex gap="200" alignSecondary="center">
              <TagButton
                scheme={topRated ? "brand" : "neutral"}
                aria-pressed={topRated}
                onPress={() => setTopRated((value) => !value)}
              >
                Top rated
              </TagButton>
              <TagButton
                scheme={priceSort !== "none" ? "brand" : "neutral"}
                aria-label={
                  priceSort === "none"
                    ? "Sort by price"
                    : priceSort === "desc"
                      ? "Price: high to low"
                      : "Price: low to high"
                }
                onPress={() => setPriceSort((value) => nextPriceSort[value])}
              >
                Price
                {priceSort === "asc" ? (
                  <IconChevronUp size="16" />
                ) : (
                  <IconChevronDown size="16" />
                )}
              </TagButton>
            </Flex>
          </Flex>
        </FlexItem>
        <Grid columns={columns} gap={isMobile ? "600" : "1200"}>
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
