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

export function ProductGrid() {
  const { products, isLoading } = useProducts();
  const { isMobile } = useMediaQuery();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      if (topRated && product.rating < TOP_RATED_THRESHOLD) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
    if (priceSort === "desc") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (priceSort === "asc") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    return filtered;
  }, [products, query, topRated, priceSort]);

  const cyclePriceSort = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={isMobile ? "600" : "1200"} variant="stroke">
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
              onPress={() => setTopRated((v) => !v)}
            >
              Top rated
            </Button>
            <Button
              size="small"
              variant={priceSort === "none" ? "neutral" : "primary"}
              onPress={cyclePriceSort}
              aria-label={
                priceSort === "none"
                  ? "Price: not sorted"
                  : priceSort === "desc"
                    ? "Price: high to low"
                    : "Price: low to high"
              }
            >
              Price
              {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
            </Button>
          </Flex>
        </Flex>
        <Flex
          direction={isMobile ? "column" : "row"}
          type="third"
          wrap
          gap="1200"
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
