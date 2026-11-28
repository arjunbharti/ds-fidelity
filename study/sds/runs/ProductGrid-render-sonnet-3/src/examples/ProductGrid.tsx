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
    let list = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) list = list.filter((p) => p.rating >= 4.75);
    if (priceSort === "desc") list = [...list].sort((a, b) => b.price - a.price);
    if (priceSort === "asc") list = [...list].sort((a, b) => a.price - b.price);
    return list;
  }, [products, query, topRated, priceSort]);

  const cyclePrice = () =>
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" gap="800" alignSecondary="stretch">
        <FlexItem>
          <Flex
            type="third"
            alignPrimary="space-between"
            alignSecondary="center"
            gap="400"
          >
            <FlexItem size="minor">
              <Search
                aria-label="Search"
                placeholder="Search"
                onSearch={setQuery}
              />
            </FlexItem>
            <FlexItem size="fill">
              <Flex gap="200" alignPrimary="end" alignSecondary="center">
              <Button
                size="small"
                variant={topRated ? "primary" : "neutral"}
                onPress={() => setTopRated((v) => !v)}
              >
                Top rated
              </Button>
              <Button
                size="small"
                variant={priceSort !== "none" ? "primary" : "neutral"}
                onPress={cyclePrice}
              >
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </Button>
              </Flex>
            </FlexItem>
          </Flex>
        </FlexItem>
        <FlexItem>
          <Flex wrap type="third" gap="600">
            {isLoading
              ? Array.from({ length: 6 }, (_, i) => (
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
