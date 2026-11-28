import { useMediaQuery } from "hooks";
import { IconShoppingBag } from "icons";
import { Flex, FlexItem, Section } from "layout";
import {
  Accordion,
  AccordionItem,
  Button,
  Image,
  SelectField,
  SelectItem,
  Tag,
  Text,
  TextHeading,
  TextList,
  TextListItem,
  TextPrice,
} from "primitives";
import { useState } from "react";
import { type Key } from "react-aria-components";

const colorOptions = ["Black", "Gray", "Blue", "Red", "White"];
const quantityOptions = [1, 2, 3, 4, 5];
const productDetails = [
  "Adjustable height and tilt",
  "Breathable mesh backrest",
  "360° swivel base",
  "Weight capacity: 250 lbs",
  "Easy assembly required",
];

export function ProductDetails() {
  const { isMobile } = useMediaQuery();
  const [color, setColor] = useState<Key | null>(null);
  const [quantity, setQuantity] = useState<Key | null>(null);

  const handleAddToCart = () => {
    // No-op for now: wire up to cart once available.
  };

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="subtle">
      <Flex
        container
        type="half"
        wrap={isMobile}
        direction={isMobile ? "column" : "row"}
        gap={isMobile ? "600" : "1200"}
        alignSecondary="stretch"
      >
        <FlexItem size={isMobile ? "full" : "half"}>
          <Image
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            alt="Black ergonomic office chair"
            aspectRatio="4-3"
            size="fill"
          />
        </FlexItem>
        <FlexItem size={isMobile ? "full" : "half"}>
          <Flex direction="column" gap="400" alignSecondary="stretch">
            <Flex direction="column" gap="200">
              <Flex gap="200" alignSecondary="center" wrap>
                <TextHeading elementType="h2">Ergonomic Office Chair</TextHeading>
                <Tag scheme="positive" variant="secondary">
                  30% Off
                </Tag>
              </Flex>
              <TextPrice currency="$" price="129.99" />
            </Flex>
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex gap="200" alignSecondary="end" wrap={isMobile}>
              <SelectField
                label="Color"
                placeholder="Select color..."
                selectedKey={color}
                onSelectionChange={setColor}
              >
                {colorOptions.map((option) => (
                  <SelectItem key={option} id={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectField>
              <SelectField
                label="Quantity"
                placeholder="Select quantity..."
                selectedKey={quantity}
                onSelectionChange={setQuantity}
              >
                {quantityOptions.map((option) => (
                  <SelectItem key={option} id={option}>
                    {String(option)}
                  </SelectItem>
                ))}
              </SelectField>
              <Button variant="primary" onPress={handleAddToCart}>
                Add <IconShoppingBag />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  {productDetails.map((detail) => (
                    <TextListItem key={detail}>{detail}</TextListItem>
                  ))}
                </TextList>
              </AccordionItem>
            </Accordion>
          </Flex>
        </FlexItem>
      </Flex>
    </Section>
  );
}
