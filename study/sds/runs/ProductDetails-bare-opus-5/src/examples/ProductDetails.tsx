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
import type { Key } from "react-aria-components";

const COLORS = ["Black", "Gray", "Blue", "Red", "White"];
const QUANTITIES = [1, 2, 3, 4, 5];
const DETAILS = [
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
    // No-op for now: wire up to cart when available.
  };

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="subtle">
      <Flex
        container
        wrap
        type="half"
        gap={isMobile ? "600" : "1200"}
        alignSecondary="start"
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
            <Flex direction="column" gap="200" alignSecondary="start">
              <Flex gap="200" alignSecondary="center">
                <TextHeading>Ergonomic Office Chair</TextHeading>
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
            <Flex gap="200" alignSecondary="end">
              <FlexItem size="fill">
                <SelectField
                  label="Color"
                  placeholder="Select color..."
                  selectedKey={color}
                  onSelectionChange={setColor}
                >
                  {COLORS.map((c) => (
                    <SelectItem key={c} id={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <FlexItem size="fill">
                <SelectField
                  label="Quantity"
                  placeholder="Select quantity..."
                  selectedKey={quantity}
                  onSelectionChange={setQuantity}
                >
                  {QUANTITIES.map((q) => (
                    <SelectItem key={q} id={q}>
                      {String(q)}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <Button variant="primary" onPress={handleAddToCart}>
                Add <IconShoppingBag />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  {DETAILS.map((detail) => (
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
