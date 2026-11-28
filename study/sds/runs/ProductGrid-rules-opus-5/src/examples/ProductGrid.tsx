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

export function ProductGrid() {
  const { isMobile } = useMediaQuery();
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = products.filter((product) => {
      if (topRated && product.rating < TOP_RATED_THRESHOLD) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
    if (priceSort === "desc") result.sort((a, b) => b.price - a.price);
    if (priceSort === "asc") result.sort((a, b) => a.price - b.price);
    return result;
  }, [products, query, topRated, priceSort]);

  const cyclePriceSort = () =>
    setPriceSort((current) =>
      current === "none" ? "desc" : current === "desc" ? "asc" : "none",
    );

  return (
    <Section padding={isMobile ? "600" : "1200"}>
      <Flex container direction="column" gap="800" alignSecondary="stretch">
        <Flex
          alignPrimary="space-between"
          alignSecondary="center"
          gap="400"
          wrap
        >
          <Search
            aria-label="Search products"
            placeholder="Search"
            onSearch={setQuery}
          />
          <Flex gap="200" alignSecondary="center">
            <TagButton
              scheme={topRated ? "brand" : "neutral"}
              variant={topRated ? "primary" : "secondary"}
              aria-pressed={topRated}
              onPress={() => setTopRated((value) => !value)}
            >
              Top rated
            </TagButton>
            <TagButton
              scheme={priceSort === "none" ? "neutral" : "brand"}
              variant={priceSort === "none" ? "secondary" : "primary"}
              aria-label={
                priceSort === "none"
                  ? "Sort by price"
                  : priceSort === "desc"
                    ? "Price: high to low"
                    : "Price: low to high"
              }
              onPress={cyclePriceSort}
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
        <FlexItem>
          <Flex
            wrap
            type={isMobile ? "auto" : "third"}
            gap="800"
            direction={isMobile ? "column" : "row"}
            alignSecondary="stretch"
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
