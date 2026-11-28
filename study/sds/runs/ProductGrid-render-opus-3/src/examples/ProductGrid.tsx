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

export function ProductGrid() {
  const { isMobile } = useMediaQuery();
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((product) => {
      if (topRated && product.rating < TOP_RATED_THRESHOLD) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
    if (priceSort === "desc") list.sort((a, b) => b.price - a.price);
    if (priceSort === "asc") list.sort((a, b) => a.price - b.price);
    return list;
  }, [products, query, topRated, priceSort]);

  const cyclePriceSort = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <FlexItem>
          <Flex
            direction={isMobile ? "column" : "row"}
            alignPrimary="space-between"
            alignSecondary={isMobile ? "stretch" : "center"}
            type={isMobile ? "auto" : "third"}
            gap="400"
          >
            <Search
              aria-label="Search products"
              placeholder="Search"
              onSearch={setQuery}
            />
            <Flex gap="200" alignPrimary="end" alignSecondary="center">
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
        </FlexItem>
        <FlexItem>
          <Flex
            wrap
            type={isMobile ? "auto" : "third"}
            direction={isMobile ? "column" : "row"}
            gap="800"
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
        </FlexItem>
      </Flex>
    </Section>
  );
}
