import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, Grid, GridItem, Section } from "layout";
import {
  Search,
  TagToggle,
  TagToggleGroup,
  TagToggleList,
} from "primitives";
import { useMemo, useState } from "react";
import type { Selection } from "react-aria-components";

type PriceSort = "none" | "desc" | "asc";

const TOP_RATED_MIN = 4.75;
const SKELETON_COUNT = 9;

const nextPriceSort: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

export function ProductGrid() {
  const { isMobile, isTabletDown } = useMediaQuery();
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
    if (topRated) list = list.filter((p) => p.rating >= TOP_RATED_MIN);
    if (priceSort !== "none") {
      list = [...list].sort((a, b) =>
        priceSort === "desc" ? b.price - a.price : a.price - b.price,
      );
    }
    return list;
  }, [products, query, topRated, priceSort]);

  const selectedKeys = new Set<string>();
  if (topRated) selectedKeys.add("top-rated");
  if (priceSort !== "none") selectedKeys.add("price");

  const onSelectionChange = (keys: Selection) => {
    const next = keys === "all" ? new Set(["top-rated", "price"]) : keys;
    if (next.has("top-rated") !== topRated) setTopRated(!topRated);
    if (next.has("price") !== (priceSort !== "none")) {
      setPriceSort(nextPriceSort[priceSort]);
    }
  };

  const columns = isMobile
    ? "minmax(0, 1fr)"
    : isTabletDown
      ? "repeat(2, minmax(0, 1fr))"
      : "repeat(3, minmax(0, 1fr))";

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <Grid columns={columns} gap="600" alignItems="center">
          <GridItem>
            <Search
              aria-label="Search products"
              placeholder="Search"
              onSearch={setQuery}
            />
          </GridItem>
          <GridItem column={isMobile ? undefined : "-2 / -1"}>
            <Flex alignPrimary={isMobile ? "start" : "end"}>
              <TagToggleGroup
                aria-label="Filter and sort products"
                selectionMode="multiple"
                selectedKeys={selectedKeys}
                onSelectionChange={onSelectionChange}
              >
                <TagToggleList>
                  <TagToggle id="top-rated">Top rated</TagToggle>
                  <TagToggle
                    id="price"
                    textValue="Price"
                    aria-label={
                      priceSort === "none"
                        ? "Sort by price"
                        : priceSort === "desc"
                          ? "Price, high to low"
                          : "Price, low to high"
                    }
                  >
                    Price
                    {priceSort === "asc" ? (
                      <IconChevronUp size="16" />
                    ) : (
                      <IconChevronDown size="16" />
                    )}
                  </TagToggle>
                </TagToggleList>
              </TagToggleGroup>
            </Flex>
          </GridItem>
        </Grid>
        <Grid columns={columns} gap="600">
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
        </Grid>
      </Flex>
    </Section>
  );
}
