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

const nextSort: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

export function ProductGrid() {
  const { products, isLoading } = useProducts();
  const { isMobile } = useMediaQuery();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) result = result.filter((p) => p.rating >= 4.75);
    if (priceSort === "desc")
      result = [...result].sort((a, b) => b.price - a.price);
    if (priceSort === "asc")
      result = [...result].sort((a, b) => a.price - b.price);
    return result;
  }, [products, query, topRated, priceSort]);

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex direction="column" gap="600" alignSecondary="stretch">
        <Flex
          alignPrimary="space-between"
          alignSecondary="center"
          gap="200"
          wrap
        >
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
              variant={priceSort !== "none" ? "primary" : "neutral"}
              onPress={() => setPriceSort((s) => nextSort[s])}
            >
              Price
              {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
            </Button>
          </Flex>
        </Flex>
        <Flex container wrap type={isMobile ? "auto" : "third"} gap="400">
          {isLoading
            ? Array.from({ length: 9 }, (_, i) => (
                <ProductInfoCardSkeleton key={i} />
              ))
            : visible.map((product) => (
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
