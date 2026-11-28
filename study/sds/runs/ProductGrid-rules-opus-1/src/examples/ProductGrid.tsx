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
  const { products, isLoading } = useProducts();
  const { isMobile, isTablet } = useMediaQuery();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = products.filter((product) => {
      if (topRated && product.rating < TOP_RATED_THRESHOLD) return false;
      if (!term) return true;
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      );
    });
    if (priceSort !== "none") {
      list = [...list].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return list;
  }, [products, query, topRated, priceSort]);

  const cyclePriceSort = () =>
    setPriceSort((current) =>
      current === "none" ? "desc" : current === "desc" ? "asc" : "none",
    );

  const gridType = isMobile ? "auto" : isTablet ? "half" : "third";

  return (
    <Section padding={isMobile ? "600" : "1200"}>
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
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
                priceSort === "none"
                  ? "Sort by price"
                  : priceSort === "desc"
                    ? "Sorted by price, high to low"
                    : "Sorted by price, low to high"
              }
              onPress={cyclePriceSort}
            >
              Price
              {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
            </Button>
          </Flex>
        </Flex>

        <Flex
          direction={isMobile ? "column" : "row"}
          type={gridType}
          wrap
          gap="400"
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
      </Flex>
    </Section>
  );
}
