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

type PriceSort = "none" | "desc" | "asc";

const TOP_RATED_MIN = 4.75;
const SKELETON_COUNT = 6;

export function ProductGrid() {
  const { products, isLoading } = useProducts();
  const { isMobile, isTablet } = useMediaQuery();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (topRated && p.rating < TOP_RATED_MIN) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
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

  const onSelectionChange = (keys: "all" | Set<React.Key>) => {
    if (keys === "all") return;
    const nextTopRated = keys.has("top-rated");
    if (nextTopRated !== topRated) {
      setTopRated(nextTopRated);
      return;
    }
    // Any change to the price key cycles: none -> desc -> asc -> none
    setPriceSort((s) => (s === "none" ? "desc" : s === "desc" ? "asc" : "none"));
  };

  const columns = isMobile ? "1fr" : isTablet ? "repeat(2, 1fr)" : "repeat(3, 1fr)";

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <Grid columns={columns} gap="600" alignItems="center">
          <Search
            aria-label="Search products"
            placeholder="Search"
            onSearch={setQuery}
          />
          <GridItem column="-2 / -1">
            <Flex alignPrimary={isMobile ? "start" : "end"}>
              <TagToggleGroup
                aria-label="Filter and sort products"
                selectionMode="multiple"
                selectedKeys={selectedKeys}
                onSelectionChange={onSelectionChange}
              >
                <TagToggleList>
                  <TagToggle id="top-rated">Top rated</TagToggle>
                  <TagToggle id="price" textValue="Price">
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
