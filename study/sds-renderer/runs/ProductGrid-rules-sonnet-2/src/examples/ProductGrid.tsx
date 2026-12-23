import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Grid, Section } from "layout";
import { Button, Search } from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";
const NEXT_SORT: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

export function ProductGrid() {
  const { filteredProducts, isLoading, search } = useProducts();
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const products = useMemo(() => {
    let result = topRated
      ? filteredProducts.filter((p) => p.rating >= 4.75)
      : filteredProducts;
    if (priceSort !== "none") {
      result = [...result].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return result;
  }, [filteredProducts, topRated, priceSort]);

  return (
    <Section padding="800">
      <Flex direction="column" gap="800">
        <Flex alignSecondary="center" gap="400">
          <FlexItem size="fill">
            <Flex>
              <Search
                aria-label="Search products"
                placeholder="Search"
                onSearch={search}
              />
            </Flex>
          </FlexItem>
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
              onPress={() => setPriceSort((s) => NEXT_SORT[s])}
            >
              Price
              {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
            </Button>
          </Flex>
        </Flex>
        <Grid columns="repeat(3, minmax(0, 1fr))" gap="600">
          {isLoading
            ? Array.from({ length: 9 }, (_, i) => (
                <ProductInfoCardSkeleton key={i} />
              ))
            : products.map((product) => (
                <ProductInfoCard
                  key={product.id}
                  {...productToProductInfoCardProps(product)}
                />
              ))}
        </Grid>
      </Flex>
    </Section>
  );
}
