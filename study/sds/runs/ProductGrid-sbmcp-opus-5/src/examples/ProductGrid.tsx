import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Section } from "layout";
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

  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap={flexGap} alignSecondary="stretch">
        <FlexItem>
          <Flex
            direction={isMobile ? "column" : "row"}
            alignPrimary="space-between"
            alignSecondary={isMobile ? "stretch" : "center"}
            gap="400"
          >
            <Search
              aria-label="Search products"
              placeholder="Search"
              onSearch={setQuery}
            />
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
        <FlexItem>
          <Flex wrap type={isMobile ? "auto" : "third"} gap={flexGap}>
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
