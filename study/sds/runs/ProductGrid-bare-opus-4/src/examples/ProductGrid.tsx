import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Section } from "layout";
import { Button, Search } from "primitives";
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

  const cyclePriceSort = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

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
            <Search
              placeholder="Search"
              aria-label="Search products"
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
                variant={priceSort !== "none" ? "primary" : "neutral"}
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
              </Button>
            </Flex>
          </Flex>
        </FlexItem>
        <FlexItem>
          <Flex wrap type={isMobile ? "auto" : "third"} gap="1200" direction={isMobile ? "column" : "row"} alignSecondary="stretch">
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
