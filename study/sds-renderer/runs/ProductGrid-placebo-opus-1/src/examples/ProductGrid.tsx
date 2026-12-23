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
    const q = query.trim().toLowerCase();
    let list = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) {
      list = list.filter((p) => p.rating >= TOP_RATED_THRESHOLD);
    }
    if (priceSort !== "none") {
      list = [...list].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return list;
  }, [products, query, topRated, priceSort]);

  const cyclePriceSort = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        direction="column"
        gap={isMobile ? "600" : "1200"}
        alignSecondary="stretch"
      >
        <Flex
          direction={isMobile ? "column" : "row"}
          type="third"
          gap="400"
          alignPrimary="space-between"
          alignSecondary={isMobile ? "stretch" : "center"}
        >
          <FlexItem size="minor">
            <Search
              aria-label="Search"
              placeholder="Search"
              onSearch={setQuery}
            />
          </FlexItem>
          <Flex
            gap="200"
            alignPrimary={isMobile ? "start" : "end"}
            alignSecondary="center"
          >
            <TagButton
              scheme={topRated ? "brand" : "neutral"}
              aria-pressed={topRated}
              onPress={() => setTopRated((v) => !v)}
            >
              Top rated
            </TagButton>
            <TagButton
              scheme={priceSort !== "none" ? "brand" : "neutral"}
              aria-label={
                priceSort === "none"
                  ? "Price: not sorted"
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
        <Flex
          direction={isMobile ? "column" : "row"}
          wrap
          type="third"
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
      </Flex>
    </Section>
  );
}
