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
    const term = query.trim().toLowerCase();
    let result = products.filter(
      (product) =>
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term),
    );
    if (topRated) {
      result = result.filter(
        (product) => product.rating >= TOP_RATED_THRESHOLD,
      );
    }
    if (priceSort !== "none") {
      result = [...result].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return result;
  }, [products, query, topRated, priceSort]);

  const cyclePriceSort = () =>
    setPriceSort((current) =>
      current === "none" ? "desc" : current === "desc" ? "asc" : "none",
    );

  return (
    <Section
      padding="600"
      paddingTop={isMobile ? "600" : "1600"}
      paddingBottom={isMobile ? "600" : "1600"}
    >
      <Flex container direction="column" gap="800" alignSecondary="stretch">
        <Flex
          direction={isMobile ? "column" : "row"}
          gap="400"
          alignPrimary="space-between"
          alignSecondary={isMobile ? "stretch" : "center"}
        >
          <Search
            aria-label="Search products"
            placeholder="Search"
            onSearch={setQuery}
          />
          <Flex gap="200" alignSecondary="center">
            <TagButton
              scheme={topRated ? "brand" : "neutral"}
              variant="primary"
              aria-pressed={topRated}
              onPress={() => setTopRated((value) => !value)}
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
            direction={isMobile ? "column" : "row"}
            gap="800"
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
