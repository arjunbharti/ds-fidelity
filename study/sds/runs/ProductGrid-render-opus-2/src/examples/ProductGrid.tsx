import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, Section } from "layout";
import { Search, TagButton } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";

const TOP_RATED_THRESHOLD = 4.75;

export function ProductGrid() {
  const { products, isLoading } = useProducts();
  const { isMobile, isTablet } = useMediaQuery();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) {
      result = result.filter((p) => p.rating >= TOP_RATED_THRESHOLD);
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

  const columnType = isMobile ? "auto" : isTablet ? "half" : "third";

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex direction="column" gap="1200" alignSecondary="stretch" container>
        <Flex
          direction="row"
          alignPrimary="space-between"
          alignSecondary="center"
          gap="400"
          wrap
        >
          <Search
            placeholder="Search"
            aria-label="Search products"
            onSearch={setQuery}
          />
          <Flex direction="row" gap="200" alignSecondary="center">
            <TagButton
              scheme="neutral"
              variant={topRated ? "primary" : "secondary"}
              onPress={() => setTopRated((v) => !v)}
              aria-pressed={topRated}
            >
              Top rated
            </TagButton>
            <TagButton
              scheme="neutral"
              variant={priceSort === "none" ? "secondary" : "primary"}
              onPress={cyclePriceSort}
              aria-label={
                priceSort === "none"
                  ? "Sort by price"
                  : priceSort === "desc"
                    ? "Price: high to low"
                    : "Price: low to high"
              }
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
        <Flex
          direction={isMobile ? "column" : "row"}
          gap="600"
          type={columnType}
          wrap
        >
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => (
                <ProductInfoCardSkeleton key={i} />
              ))
            : visibleProducts.map((product) => (
                <ProductInfoCard
                  key={product.id}
                  {...productToProductInfoCardProps(product)}
                />
              ))}
        </Flex>
      </Flex>
    </Section>
  );
}
