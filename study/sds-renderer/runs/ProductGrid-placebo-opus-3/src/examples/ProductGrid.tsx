import {
  ProductInfoCard,
  ProductInfoCardSkeleton,
  productToProductInfoCardProps,
} from "compositions";
import { useProducts } from "data";
import { useMediaQuery } from "hooks";
import { IconChevronDown, IconChevronUp } from "icons";
import { Flex, FlexItem, Grid, Section } from "layout";
import {
  Search,
  TagToggle,
  TagToggleGroup,
  TagToggleList,
} from "primitives";
import { useMemo, useState } from "react";

type PriceSort = "none" | "desc" | "asc";

const TOP_RATED_MIN = 4.75;
const NEXT_SORT: Record<PriceSort, PriceSort> = {
  none: "desc",
  desc: "asc",
  asc: "none",
};

export function ProductGrid() {
  const { isMobile, isTablet } = useMediaQuery();
  const { products, isLoading } = useProducts();
  const [query, setQuery] = useState("");
  const [topRated, setTopRated] = useState(false);
  const [priceSort, setPriceSort] = useState<PriceSort>("none");

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    let result = products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
    if (topRated) {
      result = result.filter((p) => p.rating >= TOP_RATED_MIN);
    }
    if (priceSort !== "none") {
      const dir = priceSort === "asc" ? 1 : -1;
      result = [...result].sort((a, b) => (a.price - b.price) * dir);
    }
    return result;
  }, [products, query, topRated, priceSort]);

  const selectedKeys = new Set<string>();
  if (topRated) selectedKeys.add("top-rated");
  if (priceSort !== "none") selectedKeys.add("price");

  const onToggle = (keys: Set<string>) => {
    if (keys.has("top-rated") !== topRated) {
      setTopRated(!topRated);
    }
    if (keys.has("price") !== (priceSort !== "none")) {
      setPriceSort(NEXT_SORT[priceSort]);
    }
  };

  const columns = isMobile
    ? "minmax(0, 1fr)"
    : isTablet
      ? "repeat(2, minmax(0, 1fr))"
      : "repeat(3, minmax(0, 1fr))";

  return (
    <Section variant="stroke" padding="600" paddingTop="1600">
      <Flex container direction="column" gap="1200" alignSecondary="stretch">
        <Flex
          type="third"
          wrap
          gap="600"
          alignPrimary="space-between"
          alignSecondary="center"
        >
          <FlexItem size="minor">
            <Search
              aria-label="Search products"
              placeholder="Search"
              onSearch={setQuery}
            />
          </FlexItem>
          <TagToggleGroup
            aria-label="Product filters"
            selectionMode="multiple"
            selectedKeys={selectedKeys}
            onSelectionChange={(keys) =>
              onToggle(new Set(Array.from(keys as Set<string>)))
            }
          >
            <TagToggleList>
              <TagToggle id="top-rated">Top rated</TagToggle>
              <TagToggle id="price" textValue="Price">
                Price
                {priceSort === "asc" ? <IconChevronUp /> : <IconChevronDown />}
              </TagToggle>
            </TagToggleList>
          </TagToggleGroup>
        </Flex>
        <Grid columns={columns} gap="600">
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
        </Grid>
      </Flex>
    </Section>
  );
}
