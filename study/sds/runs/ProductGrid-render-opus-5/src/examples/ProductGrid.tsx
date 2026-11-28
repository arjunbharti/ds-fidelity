import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { Product, useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Section } from "layout";
import { Search, TagButton } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";

const TOP_RATED_THRESHOLD = 4.75;

export function ProductGrid() {
  const { isMobile } = useMediaQuery();
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    let result: Product[] = products.filter(
      (product) =>
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term),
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

  return (
    <Section padding={isMobile ? "600" : "1200"}>
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <Flex
          direction={isMobile ? "column" : "row"}
          alignPrimary="space-between"
          alignSecondary={isMobile ? "stretch" : "center"}
          gap="400"
        >
          <FlexItem size={isMobile ? "full" : "minor"}>
            <Search
              placeholder="Search"
              aria-label="Search products"
              onSearch={setQuery}
            />
          </FlexItem>
          <Flex gap="200" alignSecondary="center">
            <TagButton
              scheme={topRated ? "brand" : "neutral"}
              variant="primary"
              aria-pressed={topRated}
              onPress={() => setTopRated((v) => !v)}
            >
              Top rated
            </TagButton>
            <TagButton
              scheme={priceSort !== "none" ? "brand" : "neutral"}
              variant="primary"
              aria-label={
                priceSort === "none"
                  ? "Sort by price"
                  : priceSort === "desc"
                    ? "Price, high to low"
                    : "Price, low to high"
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
        <Flex
          wrap
          type={isMobile ? "auto" : "third"}
          gap="800"
          direction={isMobile ? "column" : "row"}
          alignSecondary="stretch"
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
