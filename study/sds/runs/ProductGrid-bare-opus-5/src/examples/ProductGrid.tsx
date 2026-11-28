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
  const sectionPadding = isMobile ? "600" : "1600";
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
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <FlexItem>
          <Flex alignPrimary="space-between" alignSecondary="center" gap="400">
            <Search
              placeholder="Search"
              aria-label="Search products"
              onSearch={setQuery}
            />
            <Flex gap="200" alignSecondary="center">
              <TagButton
                scheme="neutral"
                variant={topRated ? "primary" : "secondary"}
                aria-pressed={topRated}
                onPress={() => setTopRated((v) => !v)}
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
                onPress={cyclePriceSort}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </TagButton>
            </Flex>
          </Flex>
        </FlexItem>
        <FlexItem>
          <Flex wrap type={isMobile ? "auto" : "third"} gap="1200">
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
