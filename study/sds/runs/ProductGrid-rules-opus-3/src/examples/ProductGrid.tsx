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

  const sectionPadding = isMobile ? "600" : "1200";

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

  const cyclePriceSort = () =>
    setPriceSort((current) =>
      current === "none" ? "desc" : current === "desc" ? "asc" : "none",
    );

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap="600" alignSecondary="stretch">
        <FlexItem>
          <Flex
            direction={isMobile ? "column" : "row"}
            alignPrimary="space-between"
            alignSecondary={isMobile ? "stretch" : "center"}
            gap="400"
          >
            <FlexItem size={isMobile ? "full" : "minor"}>
              <Search
                aria-label="Search products"
                placeholder="Search"
                onSearch={setQuery}
              />
            </FlexItem>
            <Flex gap="200" alignSecondary="center">
              <TagButton
                scheme="neutral"
                variant={topRated ? "primary" : "secondary"}
                aria-pressed={topRated}
                onPress={() => setTopRated((value) => !value)}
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
            gap="600"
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
