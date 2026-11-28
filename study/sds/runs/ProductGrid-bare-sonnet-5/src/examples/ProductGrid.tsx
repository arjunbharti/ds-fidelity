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

export function ProductGrid() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter(
      (p) =>
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)) &&
        (!topRated || p.rating >= 4.75),
    );
    if (priceSort !== "none") {
      result = [...result].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return result;
  }, [products, query, topRated, priceSort]);

  const cyclePrice = () =>
    setPriceSort((s) =>
      s === "none" ? "desc" : s === "desc" ? "asc" : "none",
    );

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap="600" alignSecondary="stretch">
        <FlexItem>
          <Flex
            alignPrimary="space-between"
            alignSecondary="center"
            gap="200"
            wrap
          >
            <Search
              aria-label="Search products"
              onSearch={setQuery}
              placeholder="Search"
            />
            <Flex gap="200" alignSecondary="center">
              <Button
                size="small"
                variant={topRated ? "primary" : "neutral"}
                onPress={() => setTopRated((v) => !v)}
              >
                Top rated
              </Button>
              <Button
                size="small"
                variant={priceSort === "none" ? "neutral" : "primary"}
                onPress={cyclePrice}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </Button>
            </Flex>
          </Flex>
        </FlexItem>
        <FlexItem>
          <Flex wrap type="third" gap="600">
            {isLoading
              ? Array.from({ length: 9 }, (_, i) => (
                  <ProductInfoCardSkeleton key={i} />
                ))
              : visible.map((p) => (
                  <ProductInfoCard
                    key={p.id}
                    {...productToProductInfoCardProps(p)}
                  />
                ))}
          </Flex>
        </FlexItem>
      </Flex>
    </Section>
  );
}
