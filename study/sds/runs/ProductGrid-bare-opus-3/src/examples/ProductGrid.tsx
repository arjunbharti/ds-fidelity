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

const nextPriceSort: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

export function ProductGrid() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const { products, isLoading } = useProducts();

  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter((product) => {
      if (topRated && product.rating < TOP_RATED_THRESHOLD) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q)
      );
    });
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
            wrap
            gap="400"
            alignPrimary="space-between"
            alignSecondary="center"
          >
            <FlexItem size="minor">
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
                onPress={() => setPriceSort((value) => nextPriceSort[value])}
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
          <Flex wrap type="third" gap="1200">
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
