import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, Section } from "layout";
import { Button, Search } from "primitives";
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

  const sectionPadding = isMobile ? "600" : "1600";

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

  const cyclePriceSort = () =>
    setPriceSort((current) =>
      current === "none" ? "desc" : current === "desc" ? "asc" : "none",
    );

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap="600" alignSecondary="stretch">
        <Flex
          direction={isMobile ? "column" : "row"}
          type={isMobile ? "auto" : "third"}
          alignPrimary="space-between"
          alignSecondary={isMobile ? "stretch" : "center"}
          gap="400"
        >
          <Search
            aria-label="Search products"
            placeholder="Search"
            onSearch={setQuery}
          />
          <Flex alignPrimary="end" alignSecondary="center" gap="200">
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
                priceSort === "none"
                  ? "Price, not sorted"
                  : priceSort === "desc"
                    ? "Price, sorted high to low"
                    : "Price, sorted low to high"
              }
              onPress={cyclePriceSort}
            >
              Price
              {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
            </Button>
          </Flex>
        </Flex>

        <Flex
          wrap
          direction={isMobile ? "column" : "row"}
          type={isMobile ? "auto" : "third"}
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
      </Flex>
    </Section>
  );
}
